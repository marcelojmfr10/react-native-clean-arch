import { beforeEach, describe, expect, test, vi } from 'vitest';

import { AttachReceiptUseCase } from '@/attachments/application/use-cases/attach-receipt.use-case';
import { FindReceiptUseCase } from '@/attachments/application/use-cases/find-receipt.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import {
  createDateProviderStub,
  createFileStorageSpy,
  createIdGeneratorStub,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  PRODUCT_ID,
  createCategory,
  createProduct,
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const photoUri = 'file:///cache/photo.jpg';

describe('AttachReceiptUseCase', () => {
  let repositories: TestRepositories;
  let fileStorage: ReturnType<typeof createFileStorageSpy>;
  let useCase: AttachReceiptUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    fileStorage = createFileStorageSpy();
    useCase = new AttachReceiptUseCase({
      repository: repositories.attachments,
      productRepository: repositories.products,
      fileStorage,
      idGenerator: createIdGeneratorStub(),
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
  });

  test('guarda la foto y FindReceiptUseCase la encuentra', async () => {
    const findReceipt = new FindReceiptUseCase({
      repository: repositories.attachments,
      fileStorage,
    });

    expect(await findReceipt.execute(PRODUCT_ID)).toBeUndefined();

    await useCase.execute({ productId: PRODUCT_ID, photoUri });

    expect(fileStorage.save).toHaveBeenCalledWith(photoUri, 'recibo-00000000.jpg');
    expect(await findReceipt.execute(PRODUCT_ID)).toEqual({
      fileName: 'recibo-00000000.jpg',
      uri: 'file:///docs/stored/recibo-00000000.jpg',
    });
  });

  test('no guarda la foto si el producto no existe', async () => {
    await expect(useCase.execute({ productId: MISSING_ID, photoUri })).rejects.toThrow(
      new NotFoundError('Producto no encontrado'),
    );
    expect(fileStorage.save).not.toHaveBeenCalled();
  });

  test('elimina la foto si no puede guardar el adjunto', async () => {
    vi.spyOn(repositories.attachments, 'save').mockRejectedValue(new Error('disco lleno'));

    await expect(useCase.execute({ productId: PRODUCT_ID, photoUri })).rejects.toThrow(
      'disco lleno',
    );
    expect(fileStorage.delete).toHaveBeenCalledWith('stored/recibo-00000000.jpg');
  });
});
