import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindCategoryByIdUseCase } from '@/categories/application/use-cases/find-category-by-id.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  createCategory,
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindCategoryByIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindCategoryByIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindCategoryByIdUseCase({ repository: repositories.categories });
    await repositories.categories.save(createCategory());
  });

  test('devuelve la categoría con ese id', async () => {
    await expect(useCase.execute(CATEGORY_ID)).resolves.toEqual(createCategory());
  });

  test('consulta con el id normalizado', async () => {
    const findById = vi.spyOn(repositories.categories, 'findById');

    await useCase.execute(` ${CATEGORY_ID.toUpperCase()} `);

    expect(findById).toHaveBeenCalledWith(CATEGORY_ID);
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Categoría no encontrada'),
    );
  });
});
