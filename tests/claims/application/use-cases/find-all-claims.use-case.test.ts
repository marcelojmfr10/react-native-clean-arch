import { beforeEach, describe, expect, test } from 'vitest';

import { FindAllClaimsUseCase } from '@/claims/application/use-cases/find-all-claims.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createClaim,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindAllClaimsUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindAllClaimsUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindAllClaimsUseCase({ repository: repositories.claims });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('devuelve una lista vacía cuando no hay registros', async () => {
    await expect(useCase.execute()).resolves.toEqual([]);
  });

  test('devuelve todos los registros en el orden del repositorio', async () => {
    const first = createClaim({ id: testId(1), openedAt: '2026-03-02' });
    const second = createClaim({ id: testId(2), openedAt: '2026-03-01' });
    await repositories.claims.save(second);
    await repositories.claims.save(first);

    await expect(useCase.execute()).resolves.toEqual([first, second]);
  });
});
