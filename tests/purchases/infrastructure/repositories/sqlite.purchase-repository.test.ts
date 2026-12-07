import type { SQLiteDatabase } from 'expo-sqlite';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { SqlitePurchaseRepository } from '@/purchases/infrastructure/repositories/sqlite.purchase-repository';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  createAttachment,
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';
import { createTestPurchase } from '../../test-purchases';

describe('SqlitePurchaseRepository', () => {
  let database: SQLiteDatabase;
  let repositories: TestRepositories;
  let repository: SqlitePurchaseRepository;
  const first = createTestPurchase({ number: 1 });
  const second = createTestPurchase({ number: 2 });

  beforeEach(async () => {
    database = await createTestDatabase();
    repositories = createRepositories(database);
    repository = new SqlitePurchaseRepository({
      database,
      productRepository: repositories.products,
      categoryRepository: repositories.categories,
      storeRepository: repositories.stores,
      warrantyRepository: repositories.warranties,
    });
    await repositories.categories.save(createCategory());
  });

  test('guarda la compra completa y la encuentra por su producto', async () => {
    await repository.save(first);

    expect(await repository.findByProductId(first.product.id)).toEqual(first);
    expect(await repository.findByProductId(MISSING_ID)).toBeUndefined();
  });

  test('admite guardar dos compras a la vez', async () => {
    await Promise.all([repository.save(first), repository.save(second)]);

    expect(await repository.findAll()).toHaveLength(2);
  });

  test('no incluye productos sin garantía ni con su garantía archivada', async () => {
    await repositories.products.save(createProduct());
    expect(await repository.findAll()).toEqual([]);

    await repositories.warranties.save(createWarranty({ isArchived: true }));
    expect(await repository.findAll()).toEqual([]);
  });

  test('no guarda nada si una parte falla', async () => {
    vi.spyOn(repositories.warranties, 'save').mockRejectedValueOnce(new Error('fallo'));

    await expect(repository.save(first)).rejects.toThrow('fallo');
    expect(await repositories.products.findAll()).toEqual([]);
    expect(await repositories.stores.findAll()).toEqual([]);

    // Una transacción fallida no bloquea la siguiente.
    await repository.save(second);
    expect(await repository.findAll()).toEqual([second]);
  });

  test('replaceAll deja solo las compras recibidas y conserva sus adjuntos', async () => {
    const third = createTestPurchase({ number: 3 });
    await repository.save(first);
    await repository.save(second);
    await repositories.attachments.save(createAttachment({ ownerId: first.product.id }));

    await repository.replaceAll([first, third]);

    expect(new Set((await repository.findAll()).map(({ product }) => product.id))).toEqual(
      new Set([first.product.id, third.product.id]),
    );
    expect(await repositories.attachments.findByOwner('product', first.product.id)).toHaveLength(1);
  });

  test('replaceAll conserva las compras anteriores si falla', async () => {
    await repository.save(first);
    vi.spyOn(repositories.warranties, 'save').mockRejectedValueOnce(new Error('fallo'));

    await expect(repository.replaceAll([second])).rejects.toThrow('fallo');
    expect(await repository.findAll()).toEqual([first]);
  });
});
