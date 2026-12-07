import { beforeEach, describe, expect, test, vi } from 'vitest';

import { DeleteCategoryUseCase } from '@/categories/application/use-cases/delete-category.use-case';
import { ConflictError, NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  createCategory,
  createProduct,
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('DeleteCategoryUseCase', () => {
  let repositories: TestRepositories;
  let useCase: DeleteCategoryUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new DeleteCategoryUseCase({
      repository: repositories.categories,
      productRepository: repositories.products,
    });
    await repositories.categories.save(createCategory());
  });

  test('elimina la categoría cuando no tiene productos', async () => {
    await useCase.execute(CATEGORY_ID);

    await expect(repositories.categories.findById(CATEGORY_ID)).resolves.toBeUndefined();
  });

  test('rechaza eliminar la categoría cuando tiene productos', async () => {
    const deleteSpy = vi.spyOn(repositories.categories, 'delete');
    await repositories.products.save(createProduct());

    await expect(useCase.execute(CATEGORY_ID)).rejects.toThrow(
      new ConflictError('No se puede eliminar una categoría que tiene productos'),
    );
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Categoría no encontrada'),
    );
  });
});
