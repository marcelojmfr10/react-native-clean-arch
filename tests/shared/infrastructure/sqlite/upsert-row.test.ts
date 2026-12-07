import type { SQLiteDatabase } from 'expo-sqlite';
import { beforeEach, describe, expect, test } from 'vitest';

import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

import { openTestDatabase } from './test-database';

describe('upsertRow', () => {
  let database: SQLiteDatabase;

  beforeEach(async () => {
    database = openTestDatabase();
    await database.execAsync('CREATE TABLE items (id TEXT PRIMARY KEY, name TEXT, size INTEGER)');
  });

  test('inserta la fila cuando el id no existe', async () => {
    await upsertRow(database, 'items', { id: 'a', name: "O'Higgins", size: null });

    await expect(database.getAllAsync('SELECT * FROM items')).resolves.toEqual([
      { id: 'a', name: "O'Higgins", size: null },
    ]);
  });

  test('actualiza solo la fila con el mismo id', async () => {
    await upsertRow(database, 'items', { id: 'a', name: 'Uno', size: 1 });
    await upsertRow(database, 'items', { id: 'b', name: 'Dos', size: 2 });

    await upsertRow(database, 'items', { id: 'a', name: 'Tres', size: null });

    await expect(database.getAllAsync('SELECT * FROM items ORDER BY id')).resolves.toEqual([
      { id: 'a', name: 'Tres', size: null },
      { id: 'b', name: 'Dos', size: 2 },
    ]);
  });
});
