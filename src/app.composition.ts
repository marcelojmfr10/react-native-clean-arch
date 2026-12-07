import { openDatabaseAsync } from 'expo-sqlite';

import { createAttachmentsModule } from '@/attachments/attachments.composition';
import { SqliteAttachmentRepository } from '@/attachments/infrastructure/repositories/sqlite.attachment-repository';
import { ExpoFileStorage } from '@/attachments/infrastructure/services/expo.file-storage';
import { createCategoriesModule } from '@/categories/categories.composition';
import { SqliteCategoryRepository } from '@/categories/infrastructure/repositories/sqlite.category-repository';
import { SqliteProductRepository } from '@/products/infrastructure/repositories/sqlite.product-repository';
import { createProductsModule } from '@/products/products.composition';
import { createPurchasesModule } from '@/purchases/purchases.composition';
import { SqliteReminderRepository } from '@/reminders/infrastructure/repositories/sqlite.reminder-repository';
import { ExpoNotificationScheduler } from '@/reminders/infrastructure/services/expo.notification-scheduler';
import { createRemindersModule } from '@/reminders/reminders.composition';
import { SqliteSettingsRepository } from '@/settings/infrastructure/repositories/sqlite.settings-repository';
import { createSettingsModule } from '@/settings/settings.composition';
import { CryptoIdGenerator } from '@/shared/infrastructure/services/crypto.id-generator';
import { ExpoFilePicker } from '@/shared/infrastructure/services/expo.file-picker';
import { ExpoFileSharer } from '@/shared/infrastructure/services/expo.file-sharer';
import { SystemDateProvider } from '@/shared/infrastructure/services/system.date-provider';
import { initializeDatabase } from '@/shared/infrastructure/sqlite/initialize-database';
import { SqliteStoreRepository } from '@/stores/infrastructure/repositories/sqlite.store-repository';
import { SqliteWarrantyRepository } from '@/warranties/infrastructure/repositories/sqlite.warranty-repository';

// Composition root: abre la base de datos, crea lo compartido y arma cada módulo.
export async function createDependencies() {
  // infraestructura compartida
  const database = await openDatabaseAsync('mis-garantias.db');
  await initializeDatabase(database);

  // repositorios y servicios
  const shared = {
    database,
    attachmentRepository: new SqliteAttachmentRepository(database),
    categoryRepository: new SqliteCategoryRepository(database),
    productRepository: new SqliteProductRepository(database),
    reminderRepository: new SqliteReminderRepository(database),
    settingsRepository: new SqliteSettingsRepository(database),
    storeRepository: new SqliteStoreRepository(database),
    warrantyRepository: new SqliteWarrantyRepository(database),
    dateProvider: new SystemDateProvider(),
    filePicker: new ExpoFilePicker(),
    fileSharer: new ExpoFileSharer(),
    fileStorage: new ExpoFileStorage(),
    idGenerator: new CryptoIdGenerator(),
    notificationScheduler: new ExpoNotificationScheduler(),
  };

  // módulos
  const { createSystemCategoriesUseCase, ...categories } = createCategoriesModule({
    ...shared,
    repository: shared.categoryRepository,
  });
  const dependencies = {
    dateProvider: shared.dateProvider,
    ...categories,
    ...createAttachmentsModule({ ...shared, repository: shared.attachmentRepository }),
    ...createProductsModule({ ...shared, repository: shared.productRepository }),
    ...createPurchasesModule(shared),
    ...createRemindersModule({ ...shared, repository: shared.reminderRepository }),
    ...createSettingsModule({ repository: shared.settingsRepository }),
  };

  await createSystemCategoriesUseCase.execute();

  return dependencies;
}

export type Dependencies = Awaited<ReturnType<typeof createDependencies>>;
