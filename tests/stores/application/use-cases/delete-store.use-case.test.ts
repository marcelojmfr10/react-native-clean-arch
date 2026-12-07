import { beforeEach, describe, expect, test, vi } from 'vitest';

import { ConflictError, NotFoundError } from '@/shared/domain/errors/domain.errors';
import { DeleteStoreUseCase } from '@/stores/application/use-cases/delete-store.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  STORE_ID,
  createCategory,
  createProduct,
  createRepositories,
  createStore,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('DeleteStoreUseCase', () => {
  let repositories: TestRepositories;
  let useCase: DeleteStoreUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new DeleteStoreUseCase({
      repository: repositories.stores,
      productRepository: repositories.products,
    });
    await repositories.categories.save(createCategory());
    await repositories.stores.save(createStore());
  });

  test('elimina la tienda cuando no tiene productos', async () => {
    await useCase.execute(STORE_ID);

    await expect(repositories.stores.findById(STORE_ID)).resolves.toBeUndefined();
  });

  test('rechaza eliminar la tienda cuando tiene productos', async () => {
    const deleteSpy = vi.spyOn(repositories.stores, 'delete');
    await repositories.products.save(createProduct({ storeId: STORE_ID }));

    await expect(useCase.execute(STORE_ID)).rejects.toThrow(
      new ConflictError('No se puede eliminar una tienda que tiene productos'),
    );
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Tienda no encontrada'),
    );
  });
});
