import { describe, expect, test } from 'vitest';

import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { normalizedId, parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';
const ID_V7 = '01942f3e-8c1a-7b2d-9e4f-1a2b3c4d5e6f';

describe('normalizedId', () => {
  test('quita los espacios y pasa a minúsculas', () => {
    expect(normalizedId(` ${ID.toUpperCase()} `)).toBe(ID);
  });
});

describe('parseEntityId', () => {
  test.each([ID, ID_V7])('acepta el UUID %s', (id) => {
    expect(parseEntityId(id)).toBe(id);
  });

  test('devuelve el id normalizado', () => {
    expect(parseEntityId(` ${ID.toUpperCase()} `)).toBe(ID);
  });

  test.each([
    ['vacío', ''],
    ['con texto libre', 'abc'],
    ['sin guiones', ID.replaceAll('-', '')],
    ['con caracteres de más', `${ID}0`],
    ['con caracteres no hexadecimales', '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6g'],
    ['de versión 0', '3f2b8c1e-4a6d-0e2f-9b7a-1c2d3e4f5a6b'],
    ['de versión 9', '3f2b8c1e-4a6d-9e2f-9b7a-1c2d3e4f5a6b'],
    ['de variante inválida', '3f2b8c1e-4a6d-4e2f-7b7a-1c2d3e4f5a6b'],
  ])('rechaza un id %s', (_description, id) => {
    expect(() => parseEntityId(id)).toThrow(new ValidationError('El id debe ser un UUID válido'));
  });

  test('menciona en el error el campo recibido', () => {
    expect(() => parseEntityId('abc', 'productId')).toThrow(
      new ValidationError('El productId debe ser un UUID válido'),
    );
  });
});
