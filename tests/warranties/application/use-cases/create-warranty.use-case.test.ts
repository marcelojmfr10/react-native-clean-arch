import { beforeEach, describe, expect, test, vi } from 'vitest';

import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';
import { CreateWarrantyUseCase } from '@/warranties/application/use-cases/create-warranty.use-case';

import {
  createDateProviderStub,
  createIdGeneratorStub,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  PRODUCT_ID,
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  productId: PRODUCT_ID,
  type: 'store',
  provider: 'Tienda Centro',
  startDate: '2026-01-10',
  durationMonths: 6,
} as const;

describe('CreateWarrantyUseCase', () => {
  let repositories: TestRepositories;
  let useCase: CreateWarrantyUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new CreateWarrantyUseCase({
      repository: repositories.warranties,
      productRepository: repositories.products,
      idGenerator: createIdGeneratorStub(),
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
  });

  test('crea la garantía con el id generado y la fecha de hoy', async () => {
    const warranty = await useCase.execute(input);

    expect(warranty).toEqual(createWarranty({ ...input, id: testId(1), createdAt: '2026-02-01' }));
    await expect(repositories.warranties.findById(testId(1))).resolves.toEqual(warranty);
  });

  test('rechaza un producto que no está registrado', async () => {
    const save = vi.spyOn(repositories.warranties, 'save');

    await expect(useCase.execute({ ...input, productId: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Producto no encontrado'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('rechaza una garantía que empieza antes de la compra', async () => {
    const save = vi.spyOn(repositories.warranties, 'save');

    await expect(useCase.execute({ ...input, startDate: '2026-01-09' })).rejects.toThrow(
      new ValidationError('La garantía no puede empezar antes de la fecha de compra del producto'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('propaga los errores del repositorio', async () => {
    const error = new Error('Sin espacio');
    vi.spyOn(repositories.warranties, 'save').mockRejectedValue(error);

    await expect(useCase.execute(input)).rejects.toBe(error);
  });
});
