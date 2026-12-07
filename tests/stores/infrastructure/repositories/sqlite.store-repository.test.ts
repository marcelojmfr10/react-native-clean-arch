import { beforeEach, describe, expect, test } from 'vitest';

import type { SqliteStoreRepository } from '@/stores/infrastructure/repositories/sqlite.store-repository';
import { ConflictError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  STORE_ID,
  createCategory,
  createProduct,
  createRepositories,
  createStore,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SqliteStoreRepository', () => {
  let repositories: TestRepositories;
  let repository: SqliteStoreRepository;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    repository = repositories.stores;
  });

  test('devuelve undefined cuando el id no está registrado', async () => {
    await expect(repository.findById(STORE_ID)).resolves.toBeUndefined();
  });

  test('guarda y recupera todos los datos', async () => {
    const store = createStore({
      website: 'https://tienda.mx',
      phone: '555',
      email: 'a@tienda.mx',
      address: 'Calle 1',
    });

    await repository.save(store);

    await expect(repository.findById(STORE_ID)).resolves.toEqual(store);
  });

  test('busca con el id normalizado', async () => {
    await repository.save(createStore());

    await expect(repository.findById(` ${STORE_ID.toUpperCase()} `)).resolves.toBeDefined();
  });

  test('reemplaza los datos cuando el id ya existe', async () => {
    const updated = createStore({ name: 'Tienda Norte' });
    await repository.save(
      createStore({
        website: 'https://tienda.mx',
        phone: '555',
        email: 'a@tienda.mx',
        address: 'Calle 1',
      }),
    );

    await repository.save(updated);

    await expect(repository.findById(STORE_ID)).resolves.toEqual(updated);
  });

  test('elimina por id e ignora un id que no existe', async () => {
    await repository.save(createStore());

    await repository.delete(MISSING_ID);
    await expect(repository.findById(STORE_ID)).resolves.toBeDefined();

    await repository.delete(STORE_ID);
    await expect(repository.findById(STORE_ID)).resolves.toBeUndefined();
  });

  test('lista todas por nombre sin distinguir mayúsculas', async () => {
    const second = createStore({ id: testId(1), name: 'Norte' });
    const first = createStore({ id: testId(2), name: 'centro' });
    await repository.save(second);
    await repository.save(first);

    await expect(repository.findAll()).resolves.toEqual([first, second]);
  });

  test('rechaza eliminar una tienda con productos y la conserva', async () => {
    await repository.save(createStore());
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct({ storeId: STORE_ID }));

    await expect(repository.delete(STORE_ID)).rejects.toThrow(
      new ConflictError('No se puede eliminar una tienda que tiene productos'),
    );
    await expect(repository.findById(STORE_ID)).resolves.toEqual(createStore());
  });
});
