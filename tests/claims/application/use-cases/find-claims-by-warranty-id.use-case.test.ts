import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindClaimsByWarrantyIdUseCase } from '@/claims/application/use-cases/find-claims-by-warranty-id.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  WARRANTY_ID,
  createCategory,
  createClaim,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindClaimsByWarrantyIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindClaimsByWarrantyIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindClaimsByWarrantyIdUseCase({ repository: repositories.claims });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('devuelve solo los de la garantía indicada', async () => {
    const expected = createClaim({ id: testId(1), warrantyId: WARRANTY_ID });
    await repositories.warranties.save(createWarranty({ id: testId(50) }));
    await repositories.claims.save(expected);
    await repositories.claims.save(createClaim({ id: testId(2), warrantyId: testId(50) }));

    await expect(useCase.execute(WARRANTY_ID)).resolves.toEqual([expected]);
  });

  test('consulta con el id normalizado', async () => {
    const findByWarrantyId = vi.spyOn(repositories.claims, 'findByWarrantyId');

    await useCase.execute(` ${WARRANTY_ID.toUpperCase()} `);

    expect(findByWarrantyId).toHaveBeenCalledWith(WARRANTY_ID);
  });

  test('devuelve una lista vacía cuando no hay coincidencias', async () => {
    await expect(useCase.execute(MISSING_ID)).resolves.toEqual([]);
  });
});
