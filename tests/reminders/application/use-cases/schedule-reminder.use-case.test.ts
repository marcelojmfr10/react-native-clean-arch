import { beforeEach, describe, expect, test } from 'vitest';

import { ScheduleReminderUseCase } from '@/reminders/application/use-cases/schedule-reminder.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  createDateProviderStub,
  createIdGeneratorStub,
  createNotificationSchedulerSpy,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  REMINDER_ID,
  WARRANTY_ID,
  createCategory,
  createProduct,
  createReminder,
  createRepositories,
  createWarranty,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = { warrantyId: WARRANTY_ID, offsetDays: 30 };

describe('ScheduleReminderUseCase', () => {
  let repositories: TestRepositories;
  let notificationScheduler: ReturnType<typeof createNotificationSchedulerSpy>;
  let dateProvider: ReturnType<typeof createDateProviderStub>;
  let useCase: ScheduleReminderUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    notificationScheduler = createNotificationSchedulerSpy();
    dateProvider = createDateProviderStub('2026-02-01');
    useCase = new ScheduleReminderUseCase({
      repository: repositories.reminders,
      warrantyRepository: repositories.warranties,
      productRepository: repositories.products,
      notificationScheduler,
      idGenerator: createIdGeneratorStub(),
      dateProvider,
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('programa un aviso nuevo', async () => {
    const reminder = await useCase.execute(input);

    expect(reminder).toMatchObject({
      status: 'scheduled',
      fireAt: '2026-12-11',
      notificationId: 'notification-1',
    });
    expect(await repositories.reminders.findByWarrantyId(WARRANTY_ID)).toEqual([reminder]);
  });

  test('reactiva el que estaba cancelado', async () => {
    await repositories.reminders.save(createReminder({ status: 'cancelled' }));

    expect(await useCase.execute(input)).toMatchObject({ id: REMINDER_ID, status: 'scheduled' });
  });

  test('no programa dos veces el mismo aviso', async () => {
    const reminder = await useCase.execute(input);

    expect(await useCase.execute(input)).toEqual(reminder);
    expect(notificationScheduler.schedule).toHaveBeenCalledOnce();
  });

  test('rechaza una fecha que ya pasó', async () => {
    dateProvider.today.mockReturnValue('2026-12-12');

    await expect(useCase.execute(input)).rejects.toThrow(new ValidationError('Esa fecha ya pasó'));
    expect(notificationScheduler.schedule).not.toHaveBeenCalled();
  });

  test('falla si la garantía no existe', async () => {
    await expect(useCase.execute({ ...input, warrantyId: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Garantía no encontrada'),
    );
  });
});
