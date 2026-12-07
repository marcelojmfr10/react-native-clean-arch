import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { Product } from '@/products/domain/entities/product.entity';
import { Purchase } from '@/purchases/domain/entities/purchase.entity';
import type { PurchaseRepository } from '@/purchases/domain/repositories/purchase.repository';
import {
  scheduleReminders,
  type ScheduleRemindersDependencies,
} from '@/reminders/application/services/schedule-reminders';
import { Settings } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { Money } from '@/shared/domain/value-objects/money.value-object';
import { Store } from '@/stores/domain/entities/store.entity';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';
import { Warranty } from '@/warranties/domain/entities/warranty.entity';

export interface RegisterPurchaseUseCaseDependencies extends ScheduleRemindersDependencies {
  repository: PurchaseRepository;
  categoryRepository: CategoryRepository;
  storeRepository: StoreRepository;
  settingsRepository: SettingsRepository;
}

export interface RegisterPurchaseInput {
  productName: string;
  storeName: string;
  categoryId: string;
  purchaseDate: IsoDate;
  price: Money;
  warrantyMonths: number;
}

export interface RegisterPurchaseResult {
  purchase: Purchase;
  // false si la compra se guardó pero no se pudieron programar sus avisos.
  remindersScheduled: boolean;
}

// Registra un producto con su garantía de fábrica. Reutiliza la tienda si ya hay una con ese nombre.
export class RegisterPurchaseUseCase {
  private readonly repository: PurchaseRepository;
  private readonly categoryRepository: CategoryRepository;
  private readonly storeRepository: StoreRepository;
  private readonly settingsRepository: SettingsRepository;
  private readonly scheduling: ScheduleRemindersDependencies;

  constructor({
    repository,
    categoryRepository,
    storeRepository,
    settingsRepository,
    ...scheduling
  }: RegisterPurchaseUseCaseDependencies) {
    this.repository = repository;
    this.categoryRepository = categoryRepository;
    this.storeRepository = storeRepository;
    this.settingsRepository = settingsRepository;
    this.scheduling = scheduling;
  }

  async execute(input: RegisterPurchaseInput): Promise<RegisterPurchaseResult> {
    const { idGenerator, dateProvider } = this.scheduling;
    const today = dateProvider.today();

    if (input.purchaseDate > today) throw new ValidationError('La fecha no puede ser futura');

    if (input.price.amountCents <= 0) throw new ValidationError('El precio debe ser mayor a 0');

    const category = await this.categoryRepository.findById(normalizedId(input.categoryId));

    if (!category) throw new NotFoundError('Categoría no encontrada');

    const store = await this.findOrCreateStore(input.storeName, today);
    const product = Product.create({
      id: idGenerator.generate(),
      name: input.productName,
      categoryId: category.id,
      storeId: store.id,
      purchaseDate: input.purchaseDate,
      purchasePrice: input.price,
      createdAt: today,
    });
    const warranty = Warranty.createForProduct(product, {
      id: idGenerator.generate(),
      type: 'manufacturer',
      provider: 'Fabricante',
      startDate: product.purchaseDate,
      durationMonths: input.warrantyMonths,
      createdAt: today,
    });
    const purchase = Purchase.create({ product, category, store, warranties: [warranty] });

    await this.repository.save(purchase);

    const settings = (await this.settingsRepository.find()) ?? Settings.createDefault();
    const remindersScheduled = await scheduleReminders(
      this.scheduling,
      product,
      warranty,
      settings.reminderOffsetsDays,
    );

    return { purchase, remindersScheduled };
  }

  private async findOrCreateStore(name: string, today: IsoDate): Promise<Store> {
    const store = Store.create({
      id: this.scheduling.idGenerator.generate(),
      name,
      createdAt: today,
    });
    const stores = await this.storeRepository.findAll();

    return stores.find((other) => other.name.toLowerCase() === store.name.toLowerCase()) ?? store;
  }
}
