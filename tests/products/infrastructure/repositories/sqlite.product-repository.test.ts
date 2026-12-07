import { beforeEach, describe, expect, test } from 'vitest';

import type { SqliteProductRepository } from '@/products/infrastructure/repositories/sqlite.product-repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  PRODUCT_ID,
  REMINDER_ID,
  STORE_ID,
  createAttachment,
  createCategory,
  createProduct,
  createRepositories,
  createStore,
  createWarranty,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SqliteProductRepository', () => {
  let repositories: TestRepositories;
  let repository: SqliteProductRepository;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    repository = repositories.products;
    await repositories.categories.save(createCategory());
    await repositories.stores.save(createStore());
  });

  test('devuelve undefined cuando el id no está registrado', async () => {
    await expect(repository.findById(PRODUCT_ID)).resolves.toBeUndefined();
  });

  test('guarda y recupera todos los datos', async () => {
    const product = createProduct({
      brand: 'Acme',
      model: 'X1',
      serialNumber: 'SN-001',
      storeId: STORE_ID,
      purchasePrice: { amountCents: 1_999_900, currency: 'MXN' },
      imageUri: 'file:///laptop.jpg',
      notes: 'En oferta',
      updatedAt: '2026-01-20',
    });

    await repository.save(product);

    await expect(repository.findById(PRODUCT_ID)).resolves.toEqual(product);
  });

  test('busca con el id normalizado', async () => {
    await repository.save(createProduct());

    await expect(repository.findById(` ${PRODUCT_ID.toUpperCase()} `)).resolves.toBeDefined();
  });

  test('reemplaza los datos cuando el id ya existe', async () => {
    const updated = createProduct({ name: 'Tablet' });
    await repository.save(
      createProduct({
        brand: 'Acme',
        model: 'X1',
        serialNumber: 'SN-001',
        storeId: STORE_ID,
        purchasePrice: { amountCents: 1_999_900, currency: 'MXN' },
        imageUri: 'file:///laptop.jpg',
        notes: 'En oferta',
        updatedAt: '2026-01-20',
      }),
    );

    await repository.save(updated);

    await expect(repository.findById(PRODUCT_ID)).resolves.toEqual(updated);
  });

  test('elimina por id e ignora un id que no existe', async () => {
    await repository.save(createProduct());

    await repository.delete(MISSING_ID);
    await expect(repository.findById(PRODUCT_ID)).resolves.toBeDefined();

    await repository.delete(PRODUCT_ID);
    await expect(repository.findById(PRODUCT_ID)).resolves.toBeUndefined();
  });

  test('rechaza guardar cuando no existe la entidad de la que depende', async () => {
    await expect(repository.save(createProduct({ categoryId: MISSING_ID }))).rejects.toThrow(
      new NotFoundError('La categoría o la tienda del producto no existe'),
    );
  });

  test('rechaza un producto cuya tienda no existe', async () => {
    await expect(repository.save(createProduct({ storeId: MISSING_ID }))).rejects.toThrow(
      new NotFoundError('La categoría o la tienda del producto no existe'),
    );
  });

  test('lista del más reciente al más antiguo y filtra por categoría y tienda', async () => {
    await repositories.categories.save(createCategory({ id: testId(50) }));
    const old = createProduct({ id: testId(1), purchaseDate: '2026-01-01', storeId: STORE_ID });
    const recent = createProduct({ id: testId(2), purchaseDate: '2026-03-01' });
    const other = createProduct({
      id: testId(3),
      purchaseDate: '2026-02-01',
      categoryId: testId(50),
      storeId: STORE_ID,
    });
    await repository.save(old);
    await repository.save(recent);
    await repository.save(other);

    await expect(repository.findAll()).resolves.toEqual([recent, other, old]);
    await expect(repository.findByCategoryId(CATEGORY_ID)).resolves.toEqual([recent, old]);
    await expect(repository.findByStoreId(STORE_ID)).resolves.toEqual([other, old]);
  });

  test('conserva el resto del agregado al actualizar el producto', async () => {
    await saveProductAggregate(repositories);

    await repository.save(createProduct({ name: 'Tablet' }));

    await expect(repositories.warranties.findAll()).resolves.toHaveLength(1);
    await expect(repositories.attachments.findById(testId(1))).resolves.toBeDefined();
  });

  test('elimina el agregado completo, sin tocar otros productos', async () => {
    await saveProductAggregate(repositories);
    await repository.save(createProduct({ id: testId(50) }));
    const otherWarranty = createWarranty({ id: testId(51), productId: testId(50) });
    const otherAttachment = createAttachment({ id: testId(52), ownerId: testId(50) });
    await repositories.warranties.save(otherWarranty);
    await repositories.attachments.save(otherAttachment);

    await repository.delete(PRODUCT_ID);

    await expect(repository.findById(PRODUCT_ID)).resolves.toBeUndefined();
    await expect(repositories.warranties.findAll()).resolves.toEqual([otherWarranty]);
    await expect(repositories.reminders.findById(REMINDER_ID)).resolves.toBeUndefined();
    await expect(repositories.claims.findAll()).resolves.toEqual([]);
    for (const id of [testId(1), testId(2), testId(3)])
      await expect(repositories.attachments.findById(id)).resolves.toBeUndefined();
    await expect(repositories.attachments.findById(testId(52))).resolves.toEqual(otherAttachment);
  });
});
