import { beforeEach, describe, expect, test, vi } from 'vitest';

import { FindAttachmentsByOwnerUseCase } from '@/attachments/application/use-cases/find-attachments-by-owner.use-case';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CLAIM_ID,
  MISSING_ID,
  PRODUCT_ID,
  WARRANTY_ID,
  createRepositories,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindAttachmentsByOwnerUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindAttachmentsByOwnerUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindAttachmentsByOwnerUseCase({ repository: repositories.attachments });
    await saveProductAggregate(repositories);
  });

  test.each([
    ['product', PRODUCT_ID, testId(1)],
    ['warranty', WARRANTY_ID, testId(2)],
    ['claim', CLAIM_ID, testId(3)],
  ] as const)('devuelve solo los adjuntos del dueño %s', async (ownerType, ownerId, expectedId) => {
    const attachments = await useCase.execute(ownerType, ownerId);

    expect(attachments.map(({ id }) => id)).toEqual([expectedId]);
  });

  test('consulta con el id normalizado', async () => {
    const findByOwner = vi.spyOn(repositories.attachments, 'findByOwner');

    await useCase.execute('product', ` ${PRODUCT_ID.toUpperCase()} `);

    expect(findByOwner).toHaveBeenCalledWith('product', PRODUCT_ID);
  });

  test('devuelve una lista vacía cuando el dueño no tiene adjuntos', async () => {
    await expect(useCase.execute('product', MISSING_ID)).resolves.toEqual([]);
  });
});
