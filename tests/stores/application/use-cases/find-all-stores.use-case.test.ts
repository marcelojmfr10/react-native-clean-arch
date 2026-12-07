import { beforeEach, describe, expect, test } from 'vitest';

import { FindAllStoresUseCase } from '@/stores/application/use-cases/find-all-stores.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createRepositories,
  createStore,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindAllStoresUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindAllStoresUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindAllStoresUseCase({ repository: repositories.stores });
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    await expect(useCase.execute()).resolves.toEqual([]);
  });

  test('devuelve todos los registros en el orden del repositorio', async () => {
    const first = createStore({ id: testId(1), name: 'Centro' });
    const second = createStore({ id: testId(2), name: 'Norte' });
    await repositories.stores.save(second);
    await repositories.stores.save(first);

    await expect(useCase.execute()).resolves.toEqual([first, second]);
  });
});
