import { beforeEach, describe, expect, test, vi } from 'vitest';

import { CreateProductUseCase } from '@/products/application/use-cases/create-product.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  createDateProviderStub,
  createIdGeneratorStub,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  STORE_ID,
  createCategory,
  createProduct,
  createRepositories,
  createStore,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  name: 'Tablet',
  categoryId: CATEGORY_ID,
  storeId: STORE_ID,
  purchaseDate: '2026-01-20',
};

describe('CreateProductUseCase', () => {
  let repositories: TestRepositories;
  let useCase: CreateProductUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new CreateProductUseCase({
      repository: repositories.products,
      categoryRepository: repositories.categories,
      storeRepository: repositories.stores,
      idGenerator: createIdGeneratorStub(),
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.stores.save(createStore());
  });

  test('crea el producto con el id generado y la fecha de hoy', async () => {
    const product = await useCase.execute(input);

    expect(product).toEqual(createProduct({ ...input, id: testId(1), createdAt: '2026-02-01' }));
    await expect(repositories.products.findById(testId(1))).resolves.toEqual(product);
  });

  test('crea un producto sin tienda', async () => {
    const product = await useCase.execute({ ...input, storeId: undefined });

    expect(product.storeId).toBeUndefined();
  });

  test.each([
    [{ categoryId: MISSING_ID }, 'Categoría no encontrada'],
    [{ storeId: MISSING_ID }, 'Tienda no encontrada'],
  ])('rechaza %j y no guarda nada', async (data, message) => {
    const save = vi.spyOn(repositories.products, 'save');

    await expect(useCase.execute({ ...input, ...data })).rejects.toThrow(
      new NotFoundError(message),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('no guarda datos inválidos', async () => {
    const save = vi.spyOn(repositories.products, 'save');

    await expect(useCase.execute({ ...input, name: ' ' })).rejects.toThrow(
      new ValidationError('El nombre del producto es obligatorio'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('propaga los errores del repositorio', async () => {
    const error = new Error('Sin espacio');
    vi.spyOn(repositories.products, 'save').mockRejectedValue(error);

    await expect(useCase.execute(input)).rejects.toBe(error);
  });
});
