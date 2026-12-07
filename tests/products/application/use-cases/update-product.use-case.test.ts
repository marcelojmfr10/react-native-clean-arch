import { beforeEach, describe, expect, test, vi } from 'vitest';

import { UpdateProductUseCase } from '@/products/application/use-cases/update-product.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import { createDateProviderStub } from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  PRODUCT_ID,
  STORE_ID,
  createCategory,
  createProduct,
  createRepositories,
  createStore,
  createWarranty,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  id: PRODUCT_ID,
  name: 'Tablet',
  categoryId: CATEGORY_ID,
  storeId: STORE_ID,
  purchaseDate: '2026-01-05',
};

describe('UpdateProductUseCase', () => {
  let repositories: TestRepositories;
  let useCase: UpdateProductUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new UpdateProductUseCase({
      repository: repositories.products,
      categoryRepository: repositories.categories,
      storeRepository: repositories.stores,
      warrantyRepository: repositories.warranties,
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.stores.save(createStore());
    await repositories.products.save(createProduct({ brand: 'Acme' }));
    await repositories.warranties.save(createWarranty({ startDate: '2026-01-10' }));
  });

  test('reemplaza los datos editables, quita los que no llegan y conserva createdAt', async () => {
    const product = await useCase.execute(input);

    expect(product).toEqual(createProduct({ ...input, updatedAt: '2026-02-01' }));
    await expect(repositories.products.findById(PRODUCT_ID)).resolves.toEqual(product);
  });

  test('acepta como fecha de compra el día en que empieza su garantía', async () => {
    const product = await useCase.execute({ ...input, purchaseDate: '2026-01-10' });

    expect(product.purchaseDate).toBe('2026-01-10');
  });

  test('rechaza una fecha de compra posterior al inicio de una de sus garantías', async () => {
    const save = vi.spyOn(repositories.products, 'save');

    await expect(useCase.execute({ ...input, purchaseDate: '2026-01-11' })).rejects.toThrow(
      new ValidationError('La garantía no puede empezar antes de la fecha de compra del producto'),
    );
    expect(save).not.toHaveBeenCalled();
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

  test('rechaza un id que no está registrado y no guarda nada', async () => {
    const save = vi.spyOn(repositories.products, 'save');

    await expect(useCase.execute({ ...input, id: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Producto no encontrado'),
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
});
