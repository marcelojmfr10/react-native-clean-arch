import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindProductByIdUseCase } from '@/products/application/use-cases/find-product-by-id.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  PRODUCT_ID,
  createCategory,
  createProduct,
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindProductByIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindProductByIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindProductByIdUseCase({ repository: repositories.products });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
  });

  test('devuelve el producto con ese id', async () => {
    await expect(useCase.execute(PRODUCT_ID)).resolves.toEqual(createProduct());
  });

  test('consulta con el id normalizado', async () => {
    const findById = vi.spyOn(repositories.products, 'findById');

    await useCase.execute(` ${PRODUCT_ID.toUpperCase()} `);

    expect(findById).toHaveBeenCalledWith(PRODUCT_ID);
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Producto no encontrado'),
    );
  });
});
