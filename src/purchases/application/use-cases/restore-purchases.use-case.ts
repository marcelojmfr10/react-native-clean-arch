import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { FileStorage } from '@/attachments/domain/services/file.storage';
import type { Category } from '@/categories/domain/entities/category.entity';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { Product } from '@/products/domain/entities/product.entity';
import { Purchase } from '@/purchases/domain/entities/purchase.entity';
import type { PurchaseRepository } from '@/purchases/domain/repositories/purchase.repository';
import type { PurchaseRecord } from '@/purchases/domain/value-objects/purchase-backup.value-object';
import {
  scheduleReminders,
  type ScheduleRemindersDependencies,
} from '@/reminders/application/services/schedule-reminders';
import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { Store } from '@/stores/domain/entities/store.entity';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';
import { Warranty } from '@/warranties/domain/entities/warranty.entity';

export interface RestorePurchasesUseCaseDependencies extends ScheduleRemindersDependencies {
  repository: PurchaseRepository;
  categoryRepository: CategoryRepository;
  storeRepository: StoreRepository;
  attachmentRepository: AttachmentRepository;
  fileStorage: FileStorage;
}

// Reemplaza todas las compras por las recibidas. Los registros vienen de un archivo que pudo
// editarse: los que no son válidos se omiten.
export class RestorePurchasesUseCase {
  private readonly repository: PurchaseRepository;
  private readonly categoryRepository: CategoryRepository;
  private readonly storeRepository: StoreRepository;
  private readonly attachmentRepository: AttachmentRepository;
  private readonly fileStorage: FileStorage;
  private readonly scheduling: ScheduleRemindersDependencies;

  constructor({
    repository,
    categoryRepository,
    storeRepository,
    attachmentRepository,
    fileStorage,
    ...scheduling
  }: RestorePurchasesUseCaseDependencies) {
    this.repository = repository;
    this.categoryRepository = categoryRepository;
    this.storeRepository = storeRepository;
    this.attachmentRepository = attachmentRepository;
    this.fileStorage = fileStorage;
    this.scheduling = scheduling;
  }

  // Devuelve cuántas compras se restauraron.
  async execute(records: readonly PurchaseRecord[]): Promise<number> {
    const restored = await this.toPurchases(records);

    // Evita perder las compras actuales por un archivo dañado.
    if (records.length > 0 && restored.size === 0)
      throw new ValidationError('El respaldo no tiene ninguna compra válida');

    const { reminderRepository, notificationScheduler } = this.scheduling;
    const oldReminders = await reminderRepository.findByStatus('scheduled');
    const oldFiles = await this.findFilesExceptOf(restored);

    await this.repository.replaceAll([...restored.values()].map(({ purchase }) => purchase));

    for (const { notificationId } of oldReminders)
      if (notificationId) await notificationScheduler.cancel(notificationId);

    for (const fileUri of oldFiles) await this.fileStorage.delete(fileUri);

    for (const { purchase, offsetsDays } of restored.values()) {
      const { product, currentWarranty } = purchase;

      // Si uno falla, por ejemplo por falta de permiso, los demás también fallarían.
      if (!(await scheduleReminders(this.scheduling, product, currentWarranty, offsetsDays))) break;
    }

    return restored.size;
  }

  // Por id de producto: si el archivo repite una compra, queda la última.
  private async toPurchases(records: readonly PurchaseRecord[]) {
    const categories = await this.categoryRepository.findAll();
    const stores = await this.storeRepository.findAll();
    const purchases = new Map<string, { purchase: Purchase; offsetsDays: number[] }>();

    for (const record of records) {
      try {
        const purchase = this.toPurchase(record, categories, stores);
        const offsetsDays = [...new Set(record.reminderOffsetsDays)];

        purchases.set(purchase.product.id, { purchase, offsetsDays });

        if (purchase.store && !stores.includes(purchase.store)) stores.push(purchase.store);
      } catch {
        continue;
      }
    }

    return purchases;
  }

  private toPurchase(record: PurchaseRecord, categories: Category[], stores: Store[]): Purchase {
    const { idGenerator, dateProvider } = this.scheduling;
    const createdAt = dateProvider.today();
    const category = categories.find(({ name }) => name === record.category);

    if (!category) throw new ValidationError(`La categoría ${record.category} no existe`);

    const storeName = record.store?.trim().toLowerCase();
    const store = storeName
      ? (stores.find(({ name }) => name.toLowerCase() === storeName) ??
        Store.create({ id: idGenerator.generate(), name: record.store ?? '', createdAt }))
      : undefined;
    const product = Product.create({
      id: record.id,
      name: record.product,
      categoryId: category.id,
      storeId: store?.id,
      purchaseDate: record.purchaseDate,
      purchasePrice: record.price,
      createdAt,
    });
    const warranties = record.warranties.map(({ type, provider, startDate, durationMonths }) =>
      Warranty.createForProduct(product, {
        id: idGenerator.generate(),
        type,
        provider,
        startDate,
        durationMonths,
        createdAt,
      }),
    );

    return Purchase.create({ product, category, store, warranties });
  }

  private async findFilesExceptOf(kept: ReadonlyMap<string, unknown>): Promise<string[]> {
    const fileUris: string[] = [];

    for (const { product } of await this.repository.findAll())
      if (!kept.has(product.id))
        for (const { fileUri } of await this.attachmentRepository.findByOwner('product', product.id))
          fileUris.push(fileUri);

    return fileUris;
  }
}
