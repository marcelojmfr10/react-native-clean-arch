import { describe, expect, test } from 'vitest';

import { ValidationError } from '@/shared/domain/errors/domain.errors';
import {
  createMoney,
  parseCurrencyCode,
  type CurrencyCode,
} from '@/shared/domain/value-objects/money.value-object';

describe('parseCurrencyCode', () => {
  test.each<CurrencyCode>(['MXN', 'USD', 'EUR', 'COP', 'ARS', 'CLP', 'PEN'])(
    'acepta la moneda %s',
    (currency) => {
      expect(parseCurrencyCode(currency)).toBe(currency);
    },
  );

  test.each(['', 'XXX', 'mxn'])('rechaza la moneda %j', (currency) => {
    expect(() => parseCurrencyCode(currency as CurrencyCode)).toThrow(
      new ValidationError(`La moneda ${currency} no es válida`),
    );
  });
});

describe('createMoney', () => {
  test.each([-100, 0, 150, Number.MAX_SAFE_INTEGER])('acepta %d centavos', (amountCents) => {
    expect(createMoney({ amountCents, currency: 'MXN' })).toEqual({ amountCents, currency: 'MXN' });
  });

  test.each([1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'rechaza %d centavos',
    (amountCents) => {
      expect(() => createMoney({ amountCents, currency: 'MXN' })).toThrow(
        new ValidationError('El monto debe ser un número entero de centavos'),
      );
    },
  );

  test('rechaza una moneda desconocida', () => {
    expect(() => createMoney({ amountCents: 100, currency: 'XXX' as CurrencyCode })).toThrow(
      new ValidationError('La moneda XXX no es válida'),
    );
  });

  test('impide modificar sus datos en ejecución', () => {
    const money = createMoney({ amountCents: 100, currency: 'MXN' });

    expect(Reflect.set(money, 'amountCents', 1)).toBe(false);
    expect(money.amountCents).toBe(100);
  });
});
