import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface DeleteWarrantyUseCaseDependencies {
  repository: WarrantyRepository;
  reminderRepository: ReminderRepository;
  notificationScheduler: NotificationScheduler;
}

export class DeleteWarrantyUseCase {
  private readonly repository: WarrantyRepository;
  private readonly reminderRepository: ReminderRepository;
  private readonly notificationScheduler: NotificationScheduler;

  constructor({
    repository,
    reminderRepository,
    notificationScheduler,
  }: DeleteWarrantyUseCaseDependencies) {
    this.repository = repository;
    this.reminderRepository = reminderRepository;
    this.notificationScheduler = notificationScheduler;
  }

  async execute(id: string): Promise<void> {
    const warranty = await this.repository.findById(normalizedId(id));

    if (!warranty) throw new NotFoundError('Garantía no encontrada');

    // Se cancelan antes de eliminar: con los recordatorios se pierde el id de sus notificaciones.
    for (const reminder of await this.reminderRepository.findByWarrantyId(warranty.id))
      if (reminder.status === 'scheduled' && reminder.notificationId)
        await this.notificationScheduler.cancel(reminder.notificationId);

    await this.repository.delete(warranty.id);
  }
}
