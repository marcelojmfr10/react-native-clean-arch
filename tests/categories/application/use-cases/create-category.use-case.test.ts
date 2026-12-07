import { beforeEach, describe, expect, test, vi } from 'vitest';

import { CreateCategoryUseCase } from '@/categories/application/use-cases/create-category.use-case';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  createDateProviderStub,
  createIdGeneratorStub,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createRepositories,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  name: 'Audio',
  icon: 'headphones',
  color: '#FFFFFF',
  defaultWarrantyMonths: 6,
};

describe('CreateCategoryUseCase', () => {
  let repositories: TestRepositories;
  let useCase: CreateCategoryUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new CreateCategoryUseCase({
      repository: repositories.categories,
      idGenerator: createIdGeneratorStub(),
      dateProvider: createDateProviderStub('2026-02-01'),
    });
  });

  test('crea la categoría con el id generado y la fecha de hoy', async () => {
    const created = await useCase.execute(input);

    expect(created).toEqual(
      createCategory({ ...input, id: testId(1), isSystem: false, createdAt: '2026-02-01' }),
    );
    await expect(repositories.categories.findById(testId(1))).resolves.toEqual(created);
  });

  test('no guarda datos inválidos', async () => {
    const save = vi.spyOn(repositories.categories, 'save');

    await expect(useCase.execute({ ...input, name: ' ' })).rejects.toThrow(
      new ValidationError('El nombre de la categoría es obligatorio'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('propaga los errores del repositorio', async () => {
    const error = new Error('Sin espacio');
    vi.spyOn(repositories.categories, 'save').mockRejectedValue(error);

    await expect(useCase.execute(input)).rejects.toBe(error);
  });
});
