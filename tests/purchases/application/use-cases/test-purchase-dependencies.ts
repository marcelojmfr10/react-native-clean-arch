import { SqlitePurchaseRepository } from '@/purchases/infrastructure/repositories/sqlite.purchase-repository';

import {
  createDateProviderStub,
  createFileStorageSpy,
  createIdGeneratorStub,
  createNotificationSchedulerSpy,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

// Todo lo que reciben los casos de uso de compras, sobre una base con una categoría.
export async function createPurchaseDependencies(today: string) {
  const database = await createTestDatabase();
  const repositories = createRepositories(database);
  const parts = {
    attachmentRepository: repositories.attachments,
    categoryRepository: repositories.categories,
    productRepository: repositories.products,
    reminderRepository: repositories.reminders,
    settingsRepository: repositories.settings,
    storeRepository: repositories.stores,
    warrantyRepository: repositories.warranties,
  };

  await repositories.categories.save(createCategory());

  return {
    ...parts,
    repository: new SqlitePurchaseRepository({ ...parts, database }),
    dateProvider: createDateProviderStub(today),
    fileStorage: createFileStorageSpy(),
    idGenerator: createIdGeneratorStub(),
    notificationScheduler: createNotificationSchedulerSpy(),
  };
}

export type TestPurchaseDependencies = Awaited<ReturnType<typeof createPurchaseDependencies>>;
