import { beforeEach, describe, expect, test, vi } from 'vitest';

import { UpdateClaimUseCase } from '@/claims/application/use-cases/update-claim.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import { createDateProviderStub } from '../../../shared/domain/services/test-services';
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

const input = {
  id: CLAIM_ID,
  issue: 'No carga',
  status: 'resolved',
  resolvedAt: '2027-05-30',
  resolution: 'Se cambió la batería',
} as const;

describe('UpdateClaimUseCase', () => {
  let repositories: TestRepositories;
  let useCase: UpdateClaimUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new UpdateClaimUseCase({
      repository: repositories.claims,
      dateProvider: createDateProviderStub('2027-06-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
    await repositories.claims.save(createClaim({ ticketNumber: 'T-1' }));
  });

  test('reemplaza los datos editables aunque la garantía ya haya vencido', async () => {
    const claim = await useCase.execute(input);

    expect(claim).toEqual(createClaim({ ...input, updatedAt: '2027-06-01' }));
    await expect(repositories.claims.findById(CLAIM_ID)).resolves.toEqual(claim);
  });

  test('rechaza resolver sin fecha de resolución', async () => {
    const save = vi.spyOn(repositories.claims, 'save');

    await expect(useCase.execute({ ...input, resolvedAt: undefined })).rejects.toThrow(
      new ValidationError('Un reclamo resuelto o rechazado debe tener fecha de resolución'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('rechaza un id que no está registrado y no guarda nada', async () => {
    const save = vi.spyOn(repositories.claims, 'save');

    await expect(useCase.execute({ ...input, id: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Reclamo no encontrado'),
    );
    expect(save).not.toHaveBeenCalled();
  });
});
