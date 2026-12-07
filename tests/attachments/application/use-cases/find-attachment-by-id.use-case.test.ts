import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindAttachmentByIdUseCase } from '@/attachments/application/use-cases/find-attachment-by-id.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  ATTACHMENT_ID,
  MISSING_ID,
  createAttachment,
  createCategory,
  createProduct,
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindAttachmentByIdUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindAttachmentByIdUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindAttachmentByIdUseCase({ repository: repositories.attachments });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.attachments.save(createAttachment());
  });

  test('devuelve el adjunto con ese id', async () => {
    await expect(useCase.execute(ATTACHMENT_ID)).resolves.toEqual(createAttachment());
  });

  test('consulta con el id normalizado', async () => {
    const findById = vi.spyOn(repositories.attachments, 'findById');

    await useCase.execute(` ${ATTACHMENT_ID.toUpperCase()} `);

    expect(findById).toHaveBeenCalledWith(ATTACHMENT_ID);
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Adjunto no encontrado'),
    );
  });
});
