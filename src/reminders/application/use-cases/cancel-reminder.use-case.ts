import { Reminder } from '@/reminders/domain/entities/reminder.entity';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';
import { ConflictError, NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface CancelReminderUseCaseDependencies {
  repository: ReminderRepository;
  notificationScheduler: NotificationScheduler;
}

export class CancelReminderUseCase {
  private readonly repository: ReminderRepository;
  private readonly notificationScheduler: NotificationScheduler;

  constructor({ repository, notificationScheduler }: CancelReminderUseCaseDependencies) {
    this.repository = repository;
    this.notificationScheduler = notificationScheduler;
  }

  async execute(id: string): Promise<Reminder> {
    const current = await this.repository.findById(normalizedId(id));

    if (!current) throw new NotFoundError('Recordatorio no encontrado');

    if (current.status !== 'scheduled')
      throw new ConflictError('Solo se puede cancelar un recordatorio programado');

    if (current.notificationId) await this.notificationScheduler.cancel(current.notificationId);

    const reminder = Reminder.create({
      ...current,
      status: 'cancelled',
      notificationId: undefined,
    });

    await this.repository.save(reminder);

    return reminder;
  }
}
