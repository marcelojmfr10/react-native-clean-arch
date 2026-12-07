import type { SQLiteDatabase } from 'expo-sqlite';

type Row = Record<string, string | number | null> & { id: string | number };

// Inserta la fila o, si el id ya existe, la actualiza. No usa INSERT OR REPLACE porque ese borra la
// fila anterior y, con ella, todo lo que depende de ella en cascada.
// La tabla y las columnas se escriben en el SQL: deben venir del código, nunca del usuario.
export async function upsertRow(database: SQLiteDatabase, table: string, row: Row): Promise<void> {
  const columns = Object.keys(row);
  const placeholders = columns.map(() => '?').join(', ');
  const updates = columns
    .filter((column) => column !== 'id')
    .map((column) => `${column} = excluded.${column}`)
    .join(', ');

  await database.runAsync(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})
     ON CONFLICT (id) DO UPDATE SET ${updates}`,
    Object.values(row),
  );
}
