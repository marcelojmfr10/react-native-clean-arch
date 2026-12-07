import { beforeEach, describe, expect, test } from 'vitest';

import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { UnarchiveWarrantyUseCase } from '@/warranties/application/use-cases/unarchive-warranty.use-case';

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

describe('UnarchiveWarrantyUseCase', () => {
  let repositories: TestRepositories;
  let useCase: UnarchiveWarrantyUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new UnarchiveWarrantyUseCase({
      repository: repositories.warranties,
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty({ isArchived: true }));
  });

  test('restaura la garantía y conserva sus demás datos', async () => {
    const warranty = await useCase.execute(WARRANTY_ID);

    expect(warranty).toEqual(createWarranty({ isArchived: false, updatedAt: '2026-02-01' }));
    await expect(repositories.warranties.findById(WARRANTY_ID)).resolves.toEqual(warranty);
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Garantía no encontrada'),
    );
  });
});
