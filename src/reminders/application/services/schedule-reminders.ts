import type { Product } from '@/products/domain/entities/product.entity';
import { Reminder, getPendingReminderOffsets } from '@/reminders/domain/entities/reminder.entity';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import type { Warranty } from '@/warranties/domain/entities/warranty.entity';

export interface ScheduleRemindersDependencies {
  reminderRepository: ReminderRepository;
  notificationScheduler: NotificationScheduler;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

// Programa los avisos de una garantía recién guardada, sin los que ya pasaron. Devuelve false si
// no se pudo, por ejemplo por falta de permiso: la garantía ya existe y no debe fallar por eso.
export async function scheduleReminders(
  dependencies: ScheduleRemindersDependencies,
  product: Product,
  warranty: Warranty,
  offsetsDays: readonly number[],
): Promise<boolean> {
  const { reminderRepository, notificationScheduler, idGenerator, dateProvider } = dependencies;
  const today = dateProvider.today();

  try {
    for (const offsetDays of getPendingReminderOffsets(warranty, offsetsDays, today)) {
      const reminder = Reminder.createForWarranty(warranty, {
        id: idGenerator.generate(),
        offsetDays,
        createdAt: today,
      });
      const notificationId = await notificationScheduler.schedule(reminder, product);

      await reminderRepository.save(Reminder.create({ ...reminder, notificationId }));
    }

    return true;
  } catch {
    return false;
  }
}
