import { beforeEach, describe, expect, test } from 'vitest';

import type { SqliteClaimRepository } from '@/claims/infrastructure/repositories/sqlite.claim-repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CLAIM_ID,
  MISSING_ID,
  WARRANTY_ID,
  createCategory,
  createClaim,
  createProduct,
  createRepositories,
  createWarranty,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SqliteClaimRepository', () => {
  let repositories: TestRepositories;
  let repository: SqliteClaimRepository;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    repository = repositories.claims;
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('devuelve undefined cuando el id no está registrado', async () => {
    await expect(repository.findById(CLAIM_ID)).resolves.toBeUndefined();
  });

  test('guarda y recupera todos los datos', async () => {
    const claim = createClaim({
      status: 'resolved',
      ticketNumber: 'T-1',
      resolvedAt: '2026-03-10',
      resolution: 'Reemplazo',
      updatedAt: '2026-03-11',
    });

    await repository.save(claim);

    await expect(repository.findById(CLAIM_ID)).resolves.toEqual(claim);
  });

  test('busca con el id normalizado', async () => {
    await repository.save(createClaim());

    await expect(repository.findById(` ${CLAIM_ID.toUpperCase()} `)).resolves.toBeDefined();
  });

  test('reemplaza los datos cuando el id ya existe', async () => {
    const updated = createClaim({ status: 'in_progress' });
    await repository.save(
      createClaim({
        status: 'resolved',
        ticketNumber: 'T-1',
        resolvedAt: '2026-03-10',
        resolution: 'Reemplazo',
        updatedAt: '2026-03-11',
      }),
    );

    await repository.save(updated);

    await expect(repository.findById(CLAIM_ID)).resolves.toEqual(updated);
  });

  test('elimina por id e ignora un id que no existe', async () => {
    await repository.save(createClaim());

    await repository.delete(MISSING_ID);
    await expect(repository.findById(CLAIM_ID)).resolves.toBeDefined();

    await repository.delete(CLAIM_ID);
    await expect(repository.findById(CLAIM_ID)).resolves.toBeUndefined();
  });

  test('rechaza guardar cuando no existe la entidad de la que depende', async () => {
    await expect(repository.save(createClaim({ warrantyId: MISSING_ID }))).rejects.toThrow(
      new NotFoundError('La garantía del reclamo no existe'),
    );
  });

  test('lista los reclamos del más reciente al más antiguo', async () => {
    await repositories.warranties.save(createWarranty({ id: testId(50) }));
    const old = createClaim({ id: testId(1), openedAt: '2026-02-01' });
    const recent = createClaim({ id: testId(2), openedAt: '2026-04-01' });
    const other = createClaim({ id: testId(3), warrantyId: testId(50), openedAt: '2026-03-01' });
    await repository.save(old);
    await repository.save(recent);
    await repository.save(other);

    await expect(repository.findAll()).resolves.toEqual([recent, other, old]);
    await expect(repository.findByWarrantyId(WARRANTY_ID)).resolves.toEqual([recent, old]);
  });

  test('elimina también sus adjuntos, sin tocar los demás', async () => {
    await saveProductAggregate(repositories);

    await repository.delete(CLAIM_ID);

    await expect(repositories.attachments.findById(testId(3))).resolves.toBeUndefined();
    await expect(repositories.attachments.findById(testId(1))).resolves.toBeDefined();
    await expect(repositories.attachments.findById(testId(2))).resolves.toBeDefined();
  });
});
