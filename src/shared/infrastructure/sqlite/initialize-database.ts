import type { SQLiteDatabase } from 'expo-sqlite';

import { migrations } from '@/shared/infrastructure/sqlite/migrations';

// Debe ejecutarse una vez por conexión, antes de usar los repositorios.
export async function initializeDatabase(database: SQLiteDatabase): Promise<void> {
  await database.execAsync('PRAGMA journal_mode = WAL');
  // SQLite no aplica las claves foráneas si no se activan en cada conexión, y hacerlo dentro de
  // una transacción no tiene efecto.
  await database.execAsync('PRAGMA foreign_keys = ON');

  const row = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  for (let version = currentVersion; version < migrations.length; version++) {
    // La versión se guarda en la misma transacción: si la migración falla, no queda a medias.
    await database.withTransactionAsync(async () => {
      await database.execAsync(migrations[version]);
      await database.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
