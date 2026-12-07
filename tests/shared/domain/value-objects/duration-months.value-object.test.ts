import { describe, expect, test } from 'vitest';

import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseDurationMonths } from '@/shared/domain/value-objects/duration-months.value-object';

describe('parseDurationMonths', () => {
  test.each([1, 12, 240])('acepta %d meses', (months) => {
    expect(parseDurationMonths(months)).toBe(months);
  });

  test.each([-1, 0, 241, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rechaza %d meses',
    (months) => {
      expect(() => parseDurationMonths(months)).toThrow(
        new ValidationError('El durationMonths debe ser un número entero entre 1 y 240'),
      );
    },
  );

  test('menciona en el error el campo recibido', () => {
    expect(() => parseDurationMonths(0, 'defaultWarrantyMonths')).toThrow(
      new ValidationError('El defaultWarrantyMonths debe ser un número entero entre 1 y 240'),
    );
  });
});
