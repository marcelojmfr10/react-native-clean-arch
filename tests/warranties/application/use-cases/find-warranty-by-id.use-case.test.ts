import { beforeEach, describe, expect, test, vi } from 'vitest';

import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { FindWarrantyByIdUseCase } from '@/warranties/application/use-cases/find-warranty-by-id.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  WARRANTY_ID,
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindWarrantyByIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindWarrantyByIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindWarrantyByIdUseCase({ repository: repositories.warranties });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('devuelve la garantía con ese id', async () => {
    await expect(useCase.execute(WARRANTY_ID)).resolves.toEqual(createWarranty());
  });

  test('consulta con el id normalizado', async () => {
    const findById = vi.spyOn(repositories.warranties, 'findById');

    await useCase.execute(` ${WARRANTY_ID.toUpperCase()} `);

    expect(findById).toHaveBeenCalledWith(WARRANTY_ID);
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Garantía no encontrada'),
    );
  });
});
