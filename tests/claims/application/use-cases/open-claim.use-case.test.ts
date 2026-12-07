import { beforeEach, describe, expect, test, vi } from 'vitest';

import { OpenClaimUseCase } from '@/claims/application/use-cases/open-claim.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  createDateProviderStub,
  createIdGeneratorStub,
} from '../../../shared/domain/services/test-services';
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

const input = { warrantyId: WARRANTY_ID, issue: 'No carga', ticketNumber: 'T-1' };

describe('OpenClaimUseCase', () => {
  let repositories: TestRepositories;
  let useCase: OpenClaimUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new OpenClaimUseCase({
      repository: repositories.claims,
      warrantyRepository: repositories.warranties,
      idGenerator: createIdGeneratorStub(),
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('abre el reclamo hoy con el id generado', async () => {
    const claim = await useCase.execute(input);

    expect(claim).toEqual(createClaim({ ...input, id: testId(1), openedAt: '2026-02-01' }));
    expect(claim.status).toBe('open');
    await expect(repositories.claims.findById(testId(1))).resolves.toEqual(claim);
  });

  test('respeta la fecha de apertura recibida', async () => {
    const claim = await useCase.execute({ ...input, openedAt: '2026-01-20' });

    expect(claim.openedAt).toBe('2026-01-20');
  });

  test('rechaza una garantía que no está registrada', async () => {
    const save = vi.spyOn(repositories.claims, 'save');

    await expect(useCase.execute({ ...input, warrantyId: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Garantía no encontrada'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('rechaza una garantía vencida el día de apertura', async () => {
    const save = vi.spyOn(repositories.claims, 'save');

    await expect(useCase.execute({ ...input, openedAt: '2027-01-11' })).rejects.toThrow(
      new ValidationError('No se puede abrir un reclamo sobre una garantía vencida'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('propaga los errores del repositorio', async () => {
    const error = new Error('Sin espacio');
    vi.spyOn(repositories.claims, 'save').mockRejectedValue(error);

    await expect(useCase.execute(input)).rejects.toBe(error);
  });
});
