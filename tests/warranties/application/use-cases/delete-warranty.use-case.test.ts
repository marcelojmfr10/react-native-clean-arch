import { beforeEach, describe, expect, test } from 'vitest';

import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { DeleteWarrantyUseCase } from '@/warranties/application/use-cases/delete-warranty.use-case';

import { createNotificationSchedulerSpy } from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  PRODUCT_ID,
  REMINDER_ID,
  WARRANTY_ID,
  createReminder,
  createRepositories,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('DeleteWarrantyUseCase', () => {
  let repositories: TestRepositories;
  let notificationScheduler: ReturnType<typeof createNotificationSchedulerSpy>;
  let useCase: DeleteWarrantyUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    notificationScheduler = createNotificationSchedulerSpy();
    useCase = new DeleteWarrantyUseCase({
      repository: repositories.warranties,
      reminderRepository: repositories.reminders,
      notificationScheduler,
    });
    await saveProductAggregate(repositories);
  });

  test('elimina la garantía con sus recordatorios y reclamos, sin tocar el producto', async () => {
    await useCase.execute(WARRANTY_ID);

    await expect(repositories.warranties.findById(WARRANTY_ID)).resolves.toBeUndefined();
    await expect(repositories.reminders.findById(REMINDER_ID)).resolves.toBeUndefined();
    await expect(repositories.claims.findAll()).resolves.toEqual([]);
    await expect(repositories.products.findById(PRODUCT_ID)).resolves.toBeDefined();
  });

  test('cancela solo las notificaciones de los recordatorios programados', async () => {
    await repositories.reminders.save(createReminder({ notificationId: 'programada' }));
    await repositories.reminders.save(
      createReminder({ id: testId(60), notificationId: 'enviada', status: 'sent' }),
    );
    await repositories.reminders.save(createReminder({ id: testId(61) }));

    await useCase.execute(WARRANTY_ID);

    expect(notificationScheduler.cancel.mock.calls).toEqual([['programada']]);
  });

  test('conserva la garantía cuando no se puede cancelar una notificación', async () => {
    const error = new Error('Notificaciones no disponibles');
    await repositories.reminders.save(createReminder({ notificationId: 'programada' }));
    notificationScheduler.cancel.mockRejectedValue(error);

    await expect(useCase.execute(WARRANTY_ID)).rejects.toBe(error);
    await expect(repositories.warranties.findById(WARRANTY_ID)).resolves.toBeDefined();
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Garantía no encontrada'),
    );
  });
});
