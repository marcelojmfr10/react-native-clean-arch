import { beforeEach, describe, expect, test } from 'vitest';

import { DeleteAttachmentUseCase } from '@/attachments/application/use-cases/delete-attachment.use-case';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  createRepositories,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('DeleteAttachmentUseCase', () => {
  let repositories: TestRepositories;
  let useCase: DeleteAttachmentUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new DeleteAttachmentUseCase({ repository: repositories.attachments });
    await saveProductAggregate(repositories);
  });

  test('elimina solo el adjunto indicado', async () => {
    await useCase.execute(testId(1));

    await expect(repositories.attachments.findById(testId(1))).resolves.toBeUndefined();
    await expect(repositories.attachments.findById(testId(2))).resolves.toBeDefined();
  });

  test('rechaza un id que no está registrado', async () => {
    await expect(useCase.execute(MISSING_ID)).rejects.toThrow(
      new NotFoundError('Adjunto no encontrado'),
    );
  });
});
