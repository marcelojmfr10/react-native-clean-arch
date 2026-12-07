import { beforeEach, describe, expect, test } from 'vitest';

import { DeleteClaimUseCase } from '@/claims/application/use-cases/delete-claim.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CLAIM_ID,
  MISSING_ID,
  WARRANTY_ID,
  createRepositories,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('DeleteClaimUseCase', () => {
  let repositories: TestRepositories;
  let useCase: DeleteClaimUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new DeleteClaimUseCase({ repository: repositories.claims });
    await saveProductAggregate(repositories);
  });

  test('elimina el reclamo con sus adjuntos', async () => {
    await useCase.execute(CLAIM_ID);

    await expect(repositories.claims.findById(CLAIM_ID)).resolves.toBeUndefined();
    await expect(repositories.attachments.findById(testId(3))).resolves.toBeUndefined();
    await expect(repositories.warranties.findById(WARRANTY_ID)).resolves.toBeDefined();
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Reclamo no encontrado'),
    );
  });
});
