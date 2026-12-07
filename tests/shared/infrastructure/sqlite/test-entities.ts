import type { SQLiteDatabase } from 'expo-sqlite';

import {
  Attachment,
  type CreateAttachmentData,
} from '@/attachments/domain/entities/attachment.entity';
import { SqliteAttachmentRepository } from '@/attachments/infrastructure/repositories/sqlite.attachment-repository';
import { Category, type CreateCategoryData } from '@/categories/domain/entities/category.entity';
import { SqliteCategoryRepository } from '@/categories/infrastructure/repositories/sqlite.category-repository';
import { Claim, type CreateClaimData } from '@/claims/domain/entities/claim.entity';
import { SqliteClaimRepository } from '@/claims/infrastructure/repositories/sqlite.claim-repository';
import { Product, type CreateProductData } from '@/products/domain/entities/product.entity';
import { SqliteProductRepository } from '@/products/infrastructure/repositories/sqlite.product-repository';
import { Reminder, type CreateReminderData } from '@/reminders/domain/entities/reminder.entity';
import { SqliteReminderRepository } from '@/reminders/infrastructure/repositories/sqlite.reminder-repository';
import { SqliteSettingsRepository } from '@/settings/infrastructure/repositories/sqlite.settings-repository';
import { Store, type CreateStoreData } from '@/stores/domain/entities/store.entity';
import { SqliteStoreRepository } from '@/stores/infrastructure/repositories/sqlite.store-repository';
import { Warranty, type CreateWarrantyData } from '@/warranties/domain/entities/warranty.entity';
import { SqliteWarrantyRepository } from '@/warranties/infrastructure/repositories/sqlite.warranty-repository';

// UUID válido y predecible a partir de un número.
export const testId = (number: number) =>
  `00000000-0000-4000-a000-${String(number).padStart(12, '0')}`;

export const CATEGORY_ID = testId(101);
export const STORE_ID = testId(102);
export const PRODUCT_ID = testId(103);
export const WARRANTY_ID = testId(104);
export const REMINDER_ID = testId(105);
export const CLAIM_ID = testId(106);
export const ATTACHMENT_ID = testId(107);
export const MISSING_ID = testId(999);

export const createCategory = (data: Partial<CreateCategoryData> = {}) =>
  Category.create({
    id: CATEGORY_ID,
    name: 'Electrónica',
    icon: 'laptopcomputer',
    color: '#1A2B3C',
    defaultWarrantyMonths: 12,
    createdAt: '2026-01-01',
    ...data,
  });

export const createStore = (data: Partial<CreateStoreData> = {}) =>
  Store.create({ id: STORE_ID, name: 'Tienda Centro', createdAt: '2026-01-01', ...data });

export const createProduct = (data: Partial<CreateProductData> = {}) =>
  Product.create({
    id: PRODUCT_ID,
    name: 'Laptop',
    categoryId: CATEGORY_ID,
    purchaseDate: '2026-01-10',
    createdAt: '2026-01-15',
    ...data,
  });

export const createWarranty = (data: Partial<CreateWarrantyData> = {}) =>
  Warranty.create({
    id: WARRANTY_ID,
    productId: PRODUCT_ID,
    type: 'manufacturer',
    provider: 'Acme',
    startDate: '2026-01-10',
    durationMonths: 12,
    createdAt: '2026-01-15',
    ...data,
  });

export const createReminder = (data: Partial<CreateReminderData> = {}) =>
  Reminder.create({
    id: REMINDER_ID,
    warrantyId: WARRANTY_ID,
    offsetDays: 30,
    fireAt: '2026-12-11',
    createdAt: '2026-01-15',
    ...data,
  });

export const createClaim = (data: Partial<CreateClaimData> = {}) =>
  Claim.create({
    id: CLAIM_ID,
    warrantyId: WARRANTY_ID,
    issue: 'No enciende',
    openedAt: '2026-03-01',
    ...data,
  });

export const createAttachment = (data: Partial<CreateAttachmentData> = {}) =>
  Attachment.create({
    id: ATTACHMENT_ID,
    ownerType: 'product',
    ownerId: PRODUCT_ID,
    kind: 'receipt',
    fileUri: 'file:///docs/ticket.pdf',
    fileName: 'ticket.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 2048,
    createdAt: '2026-01-15',
    ...data,
  });

export const createRepositories = (database: SQLiteDatabase) => ({
  attachments: new SqliteAttachmentRepository(database),
  categories: new SqliteCategoryRepository(database),
  claims: new SqliteClaimRepository(database),
  products: new SqliteProductRepository(database),
  reminders: new SqliteReminderRepository(database),
  settings: new SqliteSettingsRepository(database),
  stores: new SqliteStoreRepository(database),
  warranties: new SqliteWarrantyRepository(database),
});

export type TestRepositories = ReturnType<typeof createRepositories>;

// Guarda un producto con una garantía, y en ella un recordatorio y un reclamo. El producto, la
// garantía y el reclamo tienen un adjunto cada uno, con ids testId(1), testId(2) y testId(3).
export async function saveProductAggregate(repositories: TestRepositories): Promise<void> {
  await repositories.categories.save(createCategory());
  await repositories.products.save(createProduct());
  await repositories.warranties.save(createWarranty());
  await repositories.reminders.save(createReminder());
  await repositories.claims.save(createClaim());
  await repositories.attachments.save(createAttachment({ id: testId(1) }));
  await repositories.attachments.save(
    createAttachment({ id: testId(2), ownerType: 'warranty', ownerId: WARRANTY_ID }),
  );
  await repositories.attachments.save(
    createAttachment({ id: testId(3), ownerType: 'claim', ownerId: CLAIM_ID }),
  );
}
