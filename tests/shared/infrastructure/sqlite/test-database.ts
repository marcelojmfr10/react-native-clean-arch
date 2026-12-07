/// <reference types="node" />
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

import { initializeDatabase } from '@/shared/infrastructure/sqlite/initialize-database';

// expo-sqlite necesita un dispositivo. Este doble ofrece los métodos que usa la app sobre el SQLite
// de Node en memoria, para que las pruebas ejecuten el SQL real.
export function openTestDatabase(): SQLiteDatabase {
  // Node activa las claves foráneas por defecto; aquí se desactivan para probar que la app lo hace.
  const connection = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });

  const database = {
    execAsync: async (source: string) => connection.exec(source),
    runAsync: async (source: string, params: SQLInputValue[] = []) => {
      const { changes, lastInsertRowid } = connection.prepare(source).run(...params);
      return { changes: Number(changes), lastInsertRowId: Number(lastInsertRowid) };
    },
    getFirstAsync: async (source: string, params: SQLInputValue[] = []) =>
      connection.prepare(source).get(...params) ?? null,
    getAllAsync: async (source: string, params: SQLInputValue[] = []) =>
      connection.prepare(source).all(...params),
    withTransactionAsync: async (task: () => Promise<void>) => {
      connection.exec('BEGIN');
      try {
        await task();
        connection.exec('COMMIT');
      } catch (error) {
        connection.exec('ROLLBACK');
        throw error;
      }
    },
  };

  return database as unknown as SQLiteDatabase;
}

export async function createTestDatabase(): Promise<SQLiteDatabase> {
  const database = openTestDatabase();
  await initializeDatabase(database);

  return database;
}
