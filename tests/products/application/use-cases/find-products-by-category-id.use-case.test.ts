import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindProductsByCategoryIdUseCase } from '@/products/application/use-cases/find-products-by-category-id.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  createCategory,
  createProduct,
  createRepositories,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindProductsByCategoryIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindProductsByCategoryIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindProductsByCategoryIdUseCase({ repository: repositories.products });
    await repositories.categories.save(createCategory());
  });

  test('devuelve solo los de la categoría indicada', async () => {
    const expected = createProduct({ id: testId(1), categoryId: CATEGORY_ID });
    await repositories.categories.save(createCategory({ id: testId(50) }));
    await repositories.products.save(expected);
    await repositories.products.save(createProduct({ id: testId(2), categoryId: testId(50) }));

    await expect(useCase.execute(CATEGORY_ID)).resolves.toEqual([expected]);
  });

  test('consulta con el id normalizado', async () => {
    const findByCategoryId = vi.spyOn(repositories.products, 'findByCategoryId');

    await useCase.execute(` ${CATEGORY_ID.toUpperCase()} `);

    expect(findByCategoryId).toHaveBeenCalledWith(CATEGORY_ID);
  });

  test('devuelve una lista vacía cuando no hay coincidencias', async () => {
    await expect(useCase.execute(MISSING_ID)).resolves.toEqual([]);
  });
});
