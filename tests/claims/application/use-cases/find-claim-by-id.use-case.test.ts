import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindClaimByIdUseCase } from '@/claims/application/use-cases/find-claim-by-id.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CLAIM_ID,
  MISSING_ID,
  createCategory,
  createClaim,
  createProduct,
  createRepositories,
  createWarranty,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindClaimByIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindClaimByIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindClaimByIdUseCase({ repository: repositories.claims });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
    await repositories.claims.save(createClaim());
  });

  test('devuelve el reclamo con ese id', async () => {
    await expect(useCase.execute(CLAIM_ID)).resolves.toEqual(createClaim());
  });

  test('consulta con el id normalizado', async () => {
    const findById = vi.spyOn(repositories.claims, 'findById');

    await useCase.execute(` ${CLAIM_ID.toUpperCase()} `);

    expect(findById).toHaveBeenCalledWith(CLAIM_ID);
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Reclamo no encontrado'),
    );
  });
});
