import { beforeEach, describe, expect, test } from 'vitest';

import { CancelReminderUseCase } from '@/reminders/application/use-cases/cancel-reminder.use-case';
import { ConflictError, NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createNotificationSchedulerSpy } from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  REMINDER_ID,
  createCategory,
  createProduct,
  createReminder,
  createRepositories,
  createWarranty,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('CancelReminderUseCase', () => {
  let repositories: TestRepositories;
  let notificationScheduler: ReturnType<typeof createNotificationSchedulerSpy>;
  let useCase: CancelReminderUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    notificationScheduler = createNotificationSchedulerSpy();
    useCase = new CancelReminderUseCase({
      repository: repositories.reminders,
      notificationScheduler,
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('cancela la notificación y guarda el recordatorio como cancelado', async () => {
    await repositories.reminders.save(createReminder({ notificationId: 'programada' }));

    const reminder = await useCase.execute(REMINDER_ID);

    expect(reminder).toEqual(createReminder({ status: 'cancelled' }));
    expect(notificationScheduler.cancel.mock.calls).toEqual([['programada']]);
    await expect(repositories.reminders.findById(REMINDER_ID)).resolves.toEqual(reminder);
  });

  test('cancela un recordatorio que no tiene notificación', async () => {
    await repositories.reminders.save(createReminder());

    await expect(useCase.execute(REMINDER_ID)).resolves.toMatchObject({ status: 'cancelled' });
    expect(notificationScheduler.cancel).not.toHaveBeenCalled();
  });

  test.each(['sent', 'cancelled'] as const)('rechaza un recordatorio %s', async (status) => {
    await repositories.reminders.save(createReminder({ status, notificationId: 'anterior' }));

    await expect(useCase.execute(REMINDER_ID)).rejects.toThrow(
      new ConflictError('Solo se puede cancelar un recordatorio programado'),
    );
    expect(notificationScheduler.cancel).not.toHaveBeenCalled();
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Recordatorio no encontrado'),
    );
  });
});
