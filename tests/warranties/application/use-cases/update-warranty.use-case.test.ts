import { beforeEach, describe, expect, test, vi } from 'vitest';

import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';
import { UpdateWarrantyUseCase } from '@/warranties/application/use-cases/update-warranty.use-case';

import { createDateProviderStub } from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  WARRANTY_ID,
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  id: WARRANTY_ID,
  type: 'extended',
  provider: 'Seguros Norte',
  startDate: '2026-01-15',
  durationMonths: 24,
} as const;

describe('UpdateWarrantyUseCase', () => {
  let repositories: TestRepositories;
  let useCase: UpdateWarrantyUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new UpdateWarrantyUseCase({
      repository: repositories.warranties,
      productRepository: repositories.products,
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(
      createWarranty({ policyNumber: 'POL-1', isArchived: true }),
    );
  });

  test('reemplaza los datos editables y recalcula el vencimiento', async () => {
    const warranty = await useCase.execute(input);

    expect(warranty.endDate).toBe('2028-01-15');
    expect(warranty.policyNumber).toBeUndefined();
    await expect(repositories.warranties.findById(WARRANTY_ID)).resolves.toEqual(warranty);
  });

  test('conserva el producto, el archivado y createdAt', async () => {
    await expect(useCase.execute(input)).resolves.toEqual(
      createWarranty({ ...input, isArchived: true, updatedAt: '2026-02-01' }),
    );
  });

  test('rechaza una garantía que empieza antes de la compra', async () => {
    const save = vi.spyOn(repositories.warranties, 'save');

    await expect(useCase.execute({ ...input, startDate: '2026-01-09' })).rejects.toThrow(
      new ValidationError('La garantía no puede empezar antes de la fecha de compra del producto'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('rechaza un id que no está registrado y no guarda nada', async () => {
    const save = vi.spyOn(repositories.warranties, 'save');

    await expect(useCase.execute({ ...input, id: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Garantía no encontrada'),
    );
    expect(save).not.toHaveBeenCalled();
  });
});
