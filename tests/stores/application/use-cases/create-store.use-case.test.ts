import { beforeEach, describe, expect, test, vi } from 'vitest';

import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { CreateStoreUseCase } from '@/stores/application/use-cases/create-store.use-case';

import {
  createDateProviderStub,
  createIdGeneratorStub,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createRepositories,
  createStore,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  name: 'Tienda Norte',
  website: 'https://norte.example',
};

describe('CreateStoreUseCase', () => {
  let repositories: TestRepositories;
  let useCase: CreateStoreUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new CreateStoreUseCase({
      repository: repositories.stores,
      idGenerator: createIdGeneratorStub(),
      dateProvider: createDateProviderStub('2026-02-01'),
    });
  });

  test('crea la tienda con el id generado y la fecha de hoy', async () => {
    const created = await useCase.execute(input);

    expect(created).toEqual(
      createStore({ ...input, id: testId(1), createdAt: '2026-02-01' }),
    );
    await expect(repositories.stores.findById(testId(1))).resolves.toEqual(created);
  });

  test('no guarda datos inválidos', async () => {
    const save = vi.spyOn(repositories.stores, 'save');

    await expect(useCase.execute({ ...input, name: ' ' })).rejects.toThrow(
      new ValidationError('El nombre de la tienda es obligatorio'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('propaga los errores del repositorio', async () => {
    const error = new Error('Sin espacio');
    vi.spyOn(repositories.stores, 'save').mockRejectedValue(error);

    await expect(useCase.execute(input)).rejects.toBe(error);
  });
});
