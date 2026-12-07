import { beforeEach, describe, expect, test } from 'vitest';

import { DeleteProductUseCase } from '@/products/application/use-cases/delete-product.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createNotificationSchedulerSpy } from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  PRODUCT_ID,
  REMINDER_ID,
  createReminder,
  createRepositories,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('DeleteProductUseCase', () => {
  let repositories: TestRepositories;
  let notificationScheduler: ReturnType<typeof createNotificationSchedulerSpy>;
  let useCase: DeleteProductUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    notificationScheduler = createNotificationSchedulerSpy();
    useCase = new DeleteProductUseCase({
      repository: repositories.products,
      warrantyRepository: repositories.warranties,
      reminderRepository: repositories.reminders,
      notificationScheduler,
    });
    await saveProductAggregate(repositories);
  });

  test('elimina el producto con todo su agregado', async () => {
    await useCase.execute(PRODUCT_ID);

    await expect(repositories.products.findById(PRODUCT_ID)).resolves.toBeUndefined();
    await expect(repositories.warranties.findAll()).resolves.toEqual([]);
    await expect(repositories.reminders.findById(REMINDER_ID)).resolves.toBeUndefined();
  });

  test('cancela solo las notificaciones de los recordatorios programados', async () => {
    await repositories.reminders.save(createReminder({ notificationId: 'programada' }));
    await repositories.reminders.save(
      createReminder({ id: testId(60), notificationId: 'enviada', status: 'sent' }),
    );
    await repositories.reminders.save(createReminder({ id: testId(61) }));

    await useCase.execute(PRODUCT_ID);

    expect(notificationScheduler.cancel.mock.calls).toEqual([['programada']]);
  });

  test('conserva el producto cuando no se puede cancelar una notificación', async () => {
    const error = new Error('Notificaciones no disponibles');
    await repositories.reminders.save(createReminder({ notificationId: 'programada' }));
    notificationScheduler.cancel.mockRejectedValue(error);

    await expect(useCase.execute(PRODUCT_ID)).rejects.toBe(error);
    await expect(repositories.products.findById(PRODUCT_ID)).resolves.toBeDefined();
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Producto no encontrado'),
    );
  });
});
