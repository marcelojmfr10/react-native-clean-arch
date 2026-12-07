import { beforeEach, describe, expect, test } from 'vitest';

import type { SqliteWarrantyRepository } from '@/warranties/infrastructure/repositories/sqlite.warranty-repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CLAIM_ID,
  MISSING_ID,
  PRODUCT_ID,
  REMINDER_ID,
  WARRANTY_ID,
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  saveProductAggregate,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SqliteWarrantyRepository', () => {
  let repositories: TestRepositories;
  let repository: SqliteWarrantyRepository;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    repository = repositories.warranties;
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
  });

  test('devuelve undefined cuando el id no está registrado', async () => {
    await expect(repository.findById(WARRANTY_ID)).resolves.toBeUndefined();
  });

  test('guarda y recupera todos los datos', async () => {
    const warranty = createWarranty({
      policyNumber: 'P-1',
      coverage: 'Piezas',
      contactPhone: '555',
      contactEmail: 'a@acme.mx',
      isArchived: true,
      updatedAt: '2026-01-20',
    });

    await repository.save(warranty);

    await expect(repository.findById(WARRANTY_ID)).resolves.toEqual(warranty);
  });

  test('busca con el id normalizado', async () => {
    await repository.save(createWarranty());

    await expect(repository.findById(` ${WARRANTY_ID.toUpperCase()} `)).resolves.toBeDefined();
  });

  test('reemplaza los datos cuando el id ya existe', async () => {
    const updated = createWarranty({ provider: 'Otro' });
    await repository.save(
      createWarranty({
        policyNumber: 'P-1',
        coverage: 'Piezas',
        contactPhone: '555',
        contactEmail: 'a@acme.mx',
        isArchived: true,
        updatedAt: '2026-01-20',
      }),
    );

    await repository.save(updated);

    await expect(repository.findById(WARRANTY_ID)).resolves.toEqual(updated);
  });

  test('elimina por id e ignora un id que no existe', async () => {
    await repository.save(createWarranty());

    await repository.delete(MISSING_ID);
    await expect(repository.findById(WARRANTY_ID)).resolves.toBeDefined();

    await repository.delete(WARRANTY_ID);
    await expect(repository.findById(WARRANTY_ID)).resolves.toBeUndefined();
  });

  test('rechaza guardar cuando no existe la entidad de la que depende', async () => {
    await expect(repository.save(createWarranty({ productId: MISSING_ID }))).rejects.toThrow(
      new NotFoundError('El producto de la garantía no existe'),
    );
  });

  test('lista de la más reciente a la más antigua, con las archivadas', async () => {
    await repositories.products.save(createProduct({ id: testId(50) }));
    const old = createWarranty({ id: testId(1), startDate: '2026-01-10', isArchived: true });
    const recent = createWarranty({ id: testId(2), startDate: '2026-03-10' });
    const other = createWarranty({ id: testId(3), startDate: '2026-02-10', productId: testId(50) });
    await repository.save(old);
    await repository.save(recent);
    await repository.save(other);

    await expect(repository.findAll()).resolves.toEqual([recent, other, old]);
    await expect(repository.findByProductId(PRODUCT_ID)).resolves.toEqual([recent, old]);
  });

  test('elimina sus recordatorios, reclamos y adjuntos, pero no los del producto', async () => {
    await saveProductAggregate(repositories);

    await repository.delete(WARRANTY_ID);

    await expect(repositories.reminders.findById(REMINDER_ID)).resolves.toBeUndefined();
    await expect(repositories.claims.findById(CLAIM_ID)).resolves.toBeUndefined();
    await expect(repositories.attachments.findById(testId(2))).resolves.toBeUndefined();
    await expect(repositories.attachments.findById(testId(3))).resolves.toBeUndefined();
    await expect(repositories.products.findById(PRODUCT_ID)).resolves.toBeDefined();
    await expect(repositories.attachments.findById(testId(1))).resolves.toBeDefined();
  });
});
