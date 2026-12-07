import { CancelReminderUseCase } from '@/reminders/application/use-cases/cancel-reminder.use-case';
import { FindRemindersByStatusUseCase } from '@/reminders/application/use-cases/find-reminders-by-status.use-case';
import {
  ScheduleReminderUseCase,
  type ScheduleReminderUseCaseDependencies,
} from '@/reminders/application/use-cases/schedule-reminder.use-case';

export function createRemindersModule(dependencies: ScheduleReminderUseCaseDependencies) {
  // casos de uso
  return {
    findRemindersByStatusUseCase: new FindRemindersByStatusUseCase(dependencies),
    scheduleReminderUseCase: new ScheduleReminderUseCase(dependencies),
    cancelReminderUseCase: new CancelReminderUseCase(dependencies),
  };
}
