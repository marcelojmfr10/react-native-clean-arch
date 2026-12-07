import { beforeEach, describe, expect, test } from 'vitest';

import { FindAllWarrantiesUseCase } from '@/warranties/application/use-cases/find-all-warranties.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindAllWarrantiesUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindAllWarrantiesUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindAllWarrantiesUseCase({ repository: repositories.warranties });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    await expect(useCase.execute()).resolves.toEqual([]);
  });

  test('devuelve todos los registros en el orden del repositorio', async () => {
    const first = createWarranty({ id: testId(1), startDate: '2026-01-12' });
    const second = createWarranty({ id: testId(2), startDate: '2026-01-11' });
    await repositories.warranties.save(second);
    await repositories.warranties.save(first);

    await expect(useCase.execute()).resolves.toEqual([first, second]);
  });
});
