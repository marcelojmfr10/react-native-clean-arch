// Cambia el fallo de clave foránea de SQLite por un error de dominio; los demás quedan igual.
// expo-sqlite no expone el código del error, así que se reconoce por el mensaje de SQLite.
export function translateForeignKeyError(error: unknown, domainError: Error): unknown {
  return error instanceof Error && error.message.includes('FOREIGN KEY constraint failed')
    ? domainError
    : error;
}
