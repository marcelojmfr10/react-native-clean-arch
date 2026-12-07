import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindProductsByStoreIdUseCase } from '@/products/application/use-cases/find-products-by-store-id.use-case';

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

describe('FindProductsByStoreIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindProductsByStoreIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindProductsByStoreIdUseCase({ repository: repositories.products });
    await repositories.categories.save(createCategory());
    await repositories.stores.save(createStore());
  });

  test('devuelve solo los de la tienda indicada', async () => {
    const expected = createProduct({ id: testId(1), storeId: STORE_ID });
    await repositories.stores.save(createStore({ id: testId(50) }));
    await repositories.products.save(expected);
    await repositories.products.save(createProduct({ id: testId(2), storeId: testId(50) }));

    await expect(useCase.execute(STORE_ID)).resolves.toEqual([expected]);
  });

  test('consulta con el id normalizado', async () => {
    const findByStoreId = vi.spyOn(repositories.products, 'findByStoreId');

    await useCase.execute(` ${STORE_ID.toUpperCase()} `);

    expect(findByStoreId).toHaveBeenCalledWith(STORE_ID);
  });

  test('devuelve una lista vacía cuando no hay coincidencias', async () => {
    await expect(useCase.execute(MISSING_ID)).resolves.toEqual([]);
  });
});
