import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindWarrantiesByProductIdUseCase } from '@/warranties/application/use-cases/find-warranties-by-product-id.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  PRODUCT_ID,
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindWarrantiesByProductIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindWarrantiesByProductIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindWarrantiesByProductIdUseCase({ repository: repositories.warranties });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
  });

  test('devuelve solo los de el producto indicado', async () => {
    const expected = createWarranty({ id: testId(1), productId: PRODUCT_ID });
    await repositories.products.save(createProduct({ id: testId(50) }));
    await repositories.warranties.save(expected);
    await repositories.warranties.save(createWarranty({ id: testId(2), productId: testId(50) }));

    await expect(useCase.execute(PRODUCT_ID)).resolves.toEqual([expected]);
  });

  test('consulta con el id normalizado', async () => {
    const findByProductId = vi.spyOn(repositories.warranties, 'findByProductId');

    await useCase.execute(` ${PRODUCT_ID.toUpperCase()} `);

    expect(findByProductId).toHaveBeenCalledWith(PRODUCT_ID);
  });

  test('devuelve una lista vacía cuando no hay coincidencias', async () => {
    await expect(useCase.execute(MISSING_ID)).resolves.toEqual([]);
  });
});
