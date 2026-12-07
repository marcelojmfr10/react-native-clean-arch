import { describe, expect, test } from 'vitest';

import { initializeDatabase } from '@/shared/infrastructure/sqlite/initialize-database';
import { migrations } from '@/shared/infrastructure/sqlite/migrations';

import { openTestDatabase } from './test-database';
import { createCategory, createRepositories } from './test-entities';

describe('initializeDatabase', () => {
  test('crea las tablas y guarda la versión del esquema', async () => {
    const database = openTestDatabase();

    await initializeDatabase(database);

    const tables = await database.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
    );
    expect(tables.map(({ name }) => name)).toEqual([
      'attachments',
      'categories',
      'claims',
      'products',
      'reminders',
      'settings',
      'stores',
      'warranties',
    ]);
    await expect(database.getFirstAsync('PRAGMA user_version')).resolves.toEqual({
      user_version: migrations.length,
    });
  });

  test('activa las claves foráneas', async () => {
    const database = openTestDatabase();

    await initializeDatabase(database);

    await expect(database.getFirstAsync('PRAGMA foreign_keys')).resolves.toEqual({
      foreign_keys: 1,
    });
  });

  test('conserva los datos al ejecutarse de nuevo', async () => {
    const database = openTestDatabase();
    await initializeDatabase(database);
    const { categories } = createRepositories(database);
    await categories.save(createCategory());

    await initializeDatabase(database);

    await expect(categories.findAll()).resolves.toEqual([createCategory()]);
  });

  test('deshace la migración completa cuando falla', async () => {
    const database = openTestDatabase();
    // Hace fallar la migración a la mitad, cuando ya creó otras tablas.
    await database.execAsync('CREATE TABLE claims (id TEXT)');

    await expect(initializeDatabase(database)).rejects.toThrow('claims already exists');

    await expect(
      database.getAllAsync("SELECT name FROM sqlite_master WHERE type = 'table'"),
    ).resolves.toEqual([{ name: 'claims' }]);
    await expect(database.getFirstAsync('PRAGMA user_version')).resolves.toEqual({
      user_version: 0,
    });
  });
});
