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
  notificationScheduler: NotificationScheduler;
}

export class DeleteProductUseCase {
  private readonly repository: ProductRepository;
  private readonly warrantyRepository: WarrantyRepository;
  private readonly reminderRepository: ReminderRepository;
  private readonly notificationScheduler: NotificationScheduler;

  constructor({
    repository,
    warrantyRepository,
    reminderRepository,
    notificationScheduler,
  }: DeleteProductUseCaseDependencies) {
    this.repository = repository;
    this.warrantyRepository = warrantyRepository;
    this.reminderRepository = reminderRepository;
    this.notificationScheduler = notificationScheduler;
  }

  async execute(id: string): Promise<void> {
    const product = await this.repository.findById(normalizedId(id));

    if (!product) throw new NotFoundError('Producto no encontrado');

    // Se cancelan antes de eliminar: con los recordatorios se pierde el id de sus notificaciones.
    for (const warranty of await this.warrantyRepository.findByProductId(product.id))
      for (const reminder of await this.reminderRepository.findByWarrantyId(warranty.id))
        if (reminder.status === 'scheduled' && reminder.notificationId)
          await this.notificationScheduler.cancel(reminder.notificationId);

    await this.repository.delete(product.id);
  }
}
