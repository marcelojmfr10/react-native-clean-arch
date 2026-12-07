import { beforeEach, describe, expect, test } from 'vitest';

import { FindAllProductsUseCase } from '@/products/application/use-cases/find-all-products.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createProduct,
  createRepositories,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindAllProductsUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindAllProductsUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindAllProductsUseCase({ repository: repositories.products });
    await repositories.categories.save(createCategory());
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    await expect(useCase.execute()).resolves.toEqual([]);
  });

  test('devuelve todos los registros en el orden del repositorio', async () => {
    const first = createProduct({ id: testId(1), purchaseDate: '2026-01-02' });
    const second = createProduct({ id: testId(2), purchaseDate: '2026-01-01' });
    await repositories.products.save(second);
    await repositories.products.save(first);

    await expect(useCase.execute()).resolves.toEqual([first, second]);
  });
});
