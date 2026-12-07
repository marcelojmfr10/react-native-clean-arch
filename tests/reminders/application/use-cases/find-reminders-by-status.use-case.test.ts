import { beforeEach, describe, expect, test } from 'vitest';

import { FindRemindersByStatusUseCase } from '@/reminders/application/use-cases/find-reminders-by-status.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createProduct,
  createReminder,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindRemindersByStatusUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindRemindersByStatusUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindRemindersByStatusUseCase({ repository: repositories.reminders });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('devuelve solo los recordatorios con ese status', async () => {
    const scheduled = createReminder({ id: testId(1) });
    const sent = createReminder({ id: testId(2), status: 'sent' });
    await repositories.reminders.save(scheduled);
    await repositories.reminders.save(sent);

    await expect(useCase.execute('scheduled')).resolves.toEqual([scheduled]);
    await expect(useCase.execute('sent')).resolves.toEqual([sent]);
    await expect(useCase.execute('cancelled')).resolves.toEqual([]);
  });
});
