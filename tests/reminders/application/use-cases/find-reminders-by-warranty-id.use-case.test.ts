import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindRemindersByWarrantyIdUseCase } from '@/reminders/application/use-cases/find-reminders-by-warranty-id.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  WARRANTY_ID,
  createCategory,
  createProduct,
  createReminder,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindRemindersByWarrantyIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindRemindersByWarrantyIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindRemindersByWarrantyIdUseCase({ repository: repositories.reminders });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('devuelve solo los de la garantía indicada', async () => {
    const expected = createReminder({ id: testId(1), warrantyId: WARRANTY_ID });
    await repositories.warranties.save(createWarranty({ id: testId(50) }));
    await repositories.reminders.save(expected);
    await repositories.reminders.save(createReminder({ id: testId(2), warrantyId: testId(50) }));

    await expect(useCase.execute(WARRANTY_ID)).resolves.toEqual([expected]);
  });

  test('consulta con el id normalizado', async () => {
    const findByWarrantyId = vi.spyOn(repositories.reminders, 'findByWarrantyId');

    await useCase.execute(` ${WARRANTY_ID.toUpperCase()} `);

    expect(findByWarrantyId).toHaveBeenCalledWith(WARRANTY_ID);
  });

  test('devuelve una lista vacía cuando no hay coincidencias', async () => {
    await expect(useCase.execute(MISSING_ID)).resolves.toEqual([]);
  });
});
