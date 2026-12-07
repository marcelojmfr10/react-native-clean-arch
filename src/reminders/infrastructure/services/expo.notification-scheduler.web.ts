import type { Reminder } from '@/reminders/domain/entities/reminder.entity';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';

// Los navegadores no permiten programar avisos: en web el recordatorio se guarda, pero no suena.
export class ExpoNotificationScheduler implements NotificationScheduler {
  async schedule(reminder: Reminder): Promise<string> {
    return reminder.id;
  }

  async cancel(): Promise<void> {}
}
