import { beforeEach, describe, expect, test } from 'vitest';

import type { SqliteAttachmentRepository } from '@/attachments/infrastructure/repositories/sqlite.attachment-repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  ATTACHMENT_ID,
  MISSING_ID,
  PRODUCT_ID,
  WARRANTY_ID,
  createAttachment,
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SqliteAttachmentRepository', () => {
  let repositories: TestRepositories;
  let repository: SqliteAttachmentRepository;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    repository = repositories.attachments;
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
  });

  test('devuelve undefined cuando el id no está registrado', async () => {
    await expect(repository.findById(ATTACHMENT_ID)).resolves.toBeUndefined();
  });

  test('guarda y recupera todos los datos', async () => {
    const attachment = createAttachment();

    await repository.save(attachment);

    await expect(repository.findById(ATTACHMENT_ID)).resolves.toEqual(attachment);
  });

  test('busca con el id normalizado', async () => {
    await repository.save(createAttachment());

    await expect(repository.findById(` ${ATTACHMENT_ID.toUpperCase()} `)).resolves.toBeDefined();
  });

  test('reemplaza los datos cuando el id ya existe', async () => {
    const updated = createAttachment({ fileName: 'otro.pdf' });
    await repository.save(createAttachment());

    await repository.save(updated);

    await expect(repository.findById(ATTACHMENT_ID)).resolves.toEqual(updated);
  });

  test('elimina por id e ignora un id que no existe', async () => {
    await repository.save(createAttachment());

    await repository.delete(MISSING_ID);
    await expect(repository.findById(ATTACHMENT_ID)).resolves.toBeDefined();

    await repository.delete(ATTACHMENT_ID);
    await expect(repository.findById(ATTACHMENT_ID)).resolves.toBeUndefined();
  });

  test('rechaza guardar cuando no existe la entidad de la que depende', async () => {
    await expect(repository.save(createAttachment({ ownerId: MISSING_ID }))).rejects.toThrow(
      new NotFoundError('El dueño del adjunto no existe'),
    );
  });

  test('lista solo los adjuntos del dueño, del más antiguo al más reciente', async () => {
    await repositories.warranties.save(createWarranty());
    const recent = createAttachment({ id: testId(1), createdAt: '2026-02-01' });
    const old = createAttachment({ id: testId(2), createdAt: '2026-01-01' });
    const other = createAttachment({ id: testId(3), ownerType: 'warranty', ownerId: WARRANTY_ID });
    await repository.save(recent);
    await repository.save(old);
    await repository.save(other);

    await expect(repository.findByOwner('product', PRODUCT_ID)).resolves.toEqual([old, recent]);
    await expect(repository.findByOwner('warranty', WARRANTY_ID)).resolves.toEqual([other]);
    await expect(repository.findByOwner('claim', PRODUCT_ID)).resolves.toEqual([]);
  });

  test('rechaza un dueño que existe pero es de otro tipo', async () => {
    await expect(
      repository.save(createAttachment({ ownerType: 'claim', ownerId: PRODUCT_ID })),
    ).rejects.toThrow(new NotFoundError('El dueño del adjunto no existe'));
  });
});
