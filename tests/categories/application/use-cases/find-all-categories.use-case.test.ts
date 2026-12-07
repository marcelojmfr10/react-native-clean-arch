import { beforeEach, describe, expect, test } from 'vitest';

import { FindAllCategoriesUseCase } from '@/categories/application/use-cases/find-all-categories.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createRepositories,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindAllCategoriesUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindAllCategoriesUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindAllCategoriesUseCase({ repository: repositories.categories });
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    await expect(useCase.execute()).resolves.toEqual([]);
  });

  test('devuelve todos los registros en el orden del repositorio', async () => {
    const first = createCategory({ id: testId(1), name: 'Audio' });
    const second = createCategory({ id: testId(2), name: 'Video' });
    await repositories.categories.save(second);
    await repositories.categories.save(first);

    await expect(useCase.execute()).resolves.toEqual([first, second]);
  });
});
