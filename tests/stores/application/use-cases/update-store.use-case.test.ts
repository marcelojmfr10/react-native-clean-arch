import { beforeEach, describe, expect, test, vi } from 'vitest';

import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';
import { UpdateStoreUseCase } from '@/stores/application/use-cases/update-store.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  STORE_ID,
  createRepositories,
  createStore,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  id: STORE_ID,
  name: 'Tienda Norte',
  website: 'https://norte.example',
};

describe('UpdateStoreUseCase', () => {
  let repositories: TestRepositories;
  let useCase: UpdateStoreUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new UpdateStoreUseCase({ repository: repositories.stores });
    await repositories.stores.save(createStore({ phone: '555-0100' }));
  });

  test('reemplaza los datos editables, quita los que no llegan y conserva createdAt', async () => {
    const updated = await useCase.execute(input);

    expect(updated).toEqual(createStore({ ...input }));
    await expect(repositories.stores.findById(STORE_ID)).resolves.toEqual(updated);
  });

  test('rechaza un id que no está registrado y no guarda nada', async () => {
    const save = vi.spyOn(repositories.stores, 'save');

    await expect(useCase.execute({ ...input, id: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Tienda no encontrada'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('no guarda datos inválidos', async () => {
    const save = vi.spyOn(repositories.stores, 'save');

    await expect(useCase.execute({ ...input, name: ' ' })).rejects.toThrow(
      new ValidationError('El nombre de la tienda es obligatorio'),
    );
    expect(save).not.toHaveBeenCalled();
  });
});
