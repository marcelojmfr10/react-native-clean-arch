import { beforeEach, describe, expect, test } from 'vitest';

import type { SqliteReminderRepository } from '@/reminders/infrastructure/repositories/sqlite.reminder-repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  MISSING_ID,
  REMINDER_ID,
  WARRANTY_ID,
  createCategory,
  createProduct,
  createReminder,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SqliteReminderRepository', () => {
  let repositories: TestRepositories;
  let repository: SqliteReminderRepository;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    repository = repositories.reminders;
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
  });

  test('devuelve undefined cuando el id no está registrado', async () => {
    await expect(repository.findById(REMINDER_ID)).resolves.toBeUndefined();
  });

  test('guarda y recupera todos los datos', async () => {
    const reminder = createReminder({ notificationId: 'n-1', status: 'sent' });

    await repository.save(reminder);

    await expect(repository.findById(REMINDER_ID)).resolves.toEqual(reminder);
  });

  test('busca con el id normalizado', async () => {
    await repository.save(createReminder());

    await expect(repository.findById(` ${REMINDER_ID.toUpperCase()} `)).resolves.toBeDefined();
  });

  test('reemplaza los datos cuando el id ya existe', async () => {
    const updated = createReminder({ status: 'cancelled' });
    await repository.save(createReminder({ notificationId: 'n-1', status: 'sent' }));

    await repository.save(updated);

    await expect(repository.findById(REMINDER_ID)).resolves.toEqual(updated);
  });

  test('elimina por id e ignora un id que no existe', async () => {
    await repository.save(createReminder());

    await repository.delete(MISSING_ID);
    await expect(repository.findById(REMINDER_ID)).resolves.toBeDefined();

    await repository.delete(REMINDER_ID);
    await expect(repository.findById(REMINDER_ID)).resolves.toBeUndefined();
  });

  test('rechaza guardar cuando no existe la entidad de la que depende', async () => {
    await expect(repository.save(createReminder({ warrantyId: MISSING_ID }))).rejects.toThrow(
      new NotFoundError('La garantía del recordatorio no existe'),
    );
  });

  test('lista por garantía y por status, del aviso más próximo al más lejano', async () => {
    await repositories.warranties.save(createWarranty({ id: testId(50) }));
    const late = createReminder({ id: testId(1), fireAt: '2026-12-20' });
    const soon = createReminder({ id: testId(2), fireAt: '2026-12-01', status: 'sent' });
    const other = createReminder({ id: testId(3), fireAt: '2026-12-10', warrantyId: testId(50) });
    await repository.save(late);
    await repository.save(soon);
    await repository.save(other);

    await expect(repository.findByWarrantyId(WARRANTY_ID)).resolves.toEqual([soon, late]);
    await expect(repository.findByStatus('scheduled')).resolves.toEqual([other, late]);
    await expect(repository.findByStatus('cancelled')).resolves.toEqual([]);
  });
});
