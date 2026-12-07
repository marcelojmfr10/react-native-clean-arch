import { beforeEach, describe, expect, test, vi } from 'vitest';

import { CreateAttachmentUseCase } from '@/attachments/application/use-cases/create-attachment.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  createDateProviderStub,
  createIdGeneratorStub,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CLAIM_ID,
  MISSING_ID,
  PRODUCT_ID,
  WARRANTY_ID,
  createAttachment,
  createCategory,
  createClaim,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = {
  ownerType: 'product',
  ownerId: PRODUCT_ID,
  kind: 'photo',
  fileUri: 'file:///docs/foto.jpg',
  fileName: 'foto.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 1024,
} as const;

describe('CreateAttachmentUseCase', () => {
  let repositories: TestRepositories;
  let useCase: CreateAttachmentUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new CreateAttachmentUseCase({
      repository: repositories.attachments,
      ownerRepositories: {
        product: repositories.products,
        warranty: repositories.warranties,
        claim: repositories.claims,
      },
      idGenerator: createIdGeneratorStub(),
      dateProvider: createDateProviderStub('2026-02-01'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
    await repositories.claims.save(createClaim());
  });

  test.each([
    ['product', PRODUCT_ID],
    ['warranty', WARRANTY_ID],
    ['claim', CLAIM_ID],
  ] as const)('agrega un adjunto al dueño %s', async (ownerType, ownerId) => {
    const data = { ...input, ownerType, ownerId };

    const attachment = await useCase.execute(data);

    expect(attachment).toEqual(
      createAttachment({ ...data, id: testId(1), createdAt: '2026-02-01' }),
    );
    await expect(repositories.attachments.findById(testId(1))).resolves.toEqual(attachment);
  });

  // PRODUCT_ID existe, pero no como garantía ni como reclamo.
  test.each([
    ['product', MISSING_ID],
    ['warranty', PRODUCT_ID],
    ['claim', PRODUCT_ID],
  ] as const)('rechaza un dueño %s que no existe', async (ownerType, ownerId) => {
    const save = vi.spyOn(repositories.attachments, 'save');

    await expect(useCase.execute({ ...input, ownerType, ownerId })).rejects.toThrow(
      new NotFoundError('El dueño del adjunto no existe'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('no guarda datos inválidos', async () => {
    const save = vi.spyOn(repositories.attachments, 'save');

    await expect(useCase.execute({ ...input, mimeType: 'text/plain' })).rejects.toThrow(
      new ValidationError('El archivo debe ser una imagen o un PDF'),
    );
    expect(save).not.toHaveBeenCalled();
  });

  test('propaga los errores del repositorio', async () => {
    const error = new Error('Sin espacio');
    vi.spyOn(repositories.attachments, 'save').mockRejectedValue(error);

    await expect(useCase.execute(input)).rejects.toBe(error);
  });
});
