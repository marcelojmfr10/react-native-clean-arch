import { beforeEach, describe, expect, test, vi } from 'vitest';

import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { FindStoreByIdUseCase } from '@/stores/application/use-cases/find-store-by-id.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  STORE_ID,
  createRepositories,
  createStore,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindStoreByIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindStoreByIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindStoreByIdUseCase({ repository: repositories.stores });
    await repositories.stores.save(createStore());
  });

  test('devuelve la tienda con ese id', async () => {
    await expect(useCase.execute(STORE_ID)).resolves.toEqual(createStore());
  });

  test('consulta con el id normalizado', async () => {
    const findById = vi.spyOn(repositories.stores, 'findById');

    await useCase.execute(` ${STORE_ID.toUpperCase()} `);

    expect(findById).toHaveBeenCalledWith(STORE_ID);
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Tienda no encontrada'),
    );
  });
});
