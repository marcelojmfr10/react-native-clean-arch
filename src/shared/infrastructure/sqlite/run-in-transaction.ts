import type { SQLiteDatabase } from 'expo-sqlite';

const pending = new WeakMap<SQLiteDatabase, Promise<unknown>>();

// SQLite no admite dos transacciones a la vez en la misma conexión: cada una espera a la anterior.
export function runInTransaction(
  database: SQLiteDatabase,
  work: () => Promise<void>,
): Promise<void> {
  const previous = pending.get(database) ?? Promise.resolve();
  const current = previous.then(() => database.withTransactionAsync(work));

  // El fallo lo recibe quien llamó; la siguiente transacción se ejecuta igual.
  pending.set(
    database,
    current.catch(() => undefined),
  );

  return current;
}
