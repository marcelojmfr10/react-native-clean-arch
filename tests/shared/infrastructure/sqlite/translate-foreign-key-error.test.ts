import { describe, expect, test } from 'vitest';

import { ConflictError } from '@/shared/domain/errors/domain.errors';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';

const domainError = new ConflictError('En uso');

describe('translateForeignKeyError', () => {
  test('cambia el fallo de clave foránea por el error de dominio', () => {
    // expo-sqlite antepone su propio texto al mensaje de SQLite.
    const error = new Error('Error code 19: FOREIGN KEY constraint failed');

    expect(translateForeignKeyError(error, domainError)).toBe(domainError);
  });

  test.each([new Error('database is locked'), 'FOREIGN KEY constraint failed', undefined])(
    'devuelve sin cambios %s',
    (error) => {
      expect(translateForeignKeyError(error, domainError)).toBe(error);
    },
  );
});
