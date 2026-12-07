import { beforeEach, describe, expect, test, vi } from 'vitest';

import { UpdateCategoryUseCase } from '@/categories/application/use-cases/update-category.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  createCategory,
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  id: CATEGORY_ID,
  name: 'Audio',
  icon: 'headphones',
  color: '#FFFFFF',
  defaultWarrantyMonths: 6,
};

describe('UpdateCategoryUseCase', () => {
  let repositories: TestRepositories;
  let useCase: UpdateCategoryUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new UpdateCategoryUseCase({ repository: repositories.categories });
    await repositories.categories.save(createCategory({ isSystem: true }));
  });

  test('reemplaza los datos editables y conserva isSystem y createdAt', async () => {
    const updated = await useCase.execute(input);

    expect(updated).toEqual(createCategory({ ...input, isSystem: true }));
    await expect(repositories.categories.findById(CATEGORY_ID)).resolves.toEqual(updated);
  });

  test('rechaza un id que no está registrado y no guarda nada', async () => {
    const save = vi.spyOn(repositories.categories, 'save');

    await expect(useCase.execute({ ...input, id: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Categoría no encontrada'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('no guarda datos inválidos', async () => {
    const save = vi.spyOn(repositories.categories, 'save');

    await expect(useCase.execute({ ...input, name: ' ' })).rejects.toThrow(
      new ValidationError('El nombre de la categoría es obligatorio'),
    );
    expect(save).not.toHaveBeenCalled();
  });
});
