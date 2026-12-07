import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { FileStorage } from '@/attachments/domain/services/file.storage';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface DeleteProductUseCaseDependencies {
  repository: ProductRepository;
  warrantyRepository: WarrantyRepository;
  reminderRepository: ReminderRepository;
  attachmentRepository: AttachmentRepository;
  notificationScheduler: NotificationScheduler;
  fileStorage: FileStorage;
}

export class DeleteProductUseCase {
  private readonly repository: ProductRepository;
  private readonly warrantyRepository: WarrantyRepository;
  private readonly reminderRepository: ReminderRepository;
  private readonly attachmentRepository: AttachmentRepository;
  private readonly notificationScheduler: NotificationScheduler;
  private readonly fileStorage: FileStorage;

  constructor({
    repository,
    warrantyRepository,
    reminderRepository,
    attachmentRepository,
    notificationScheduler,
    fileStorage,
  }: DeleteProductUseCaseDependencies) {
    this.repository = repository;
    this.warrantyRepository = warrantyRepository;
    this.reminderRepository = reminderRepository;
    this.attachmentRepository = attachmentRepository;
    this.notificationScheduler = notificationScheduler;
    this.fileStorage = fileStorage;
  }

  async execute(id: string): Promise<void> {
    const product = await this.repository.findById(normalizedId(id));

    if (!product) throw new NotFoundError('Producto no encontrado');

    // Se cancelan antes de eliminar: con los recordatorios se pierde el id de sus notificaciones.
    for (const warranty of await this.warrantyRepository.findByProductId(product.id))
      for (const reminder of await this.reminderRepository.findByWarrantyId(warranty.id))
        if (reminder.status === 'scheduled' && reminder.notificationId)
          await this.notificationScheduler.cancel(reminder.notificationId);

    const attachments = await this.attachmentRepository.findByOwner('product', product.id);

    await this.repository.delete(product.id);

    // Los archivos van al final: si la eliminación falla, el producto conserva sus adjuntos.
    for (const attachment of attachments) await this.fileStorage.delete(attachment.fileUri);
  }
}
