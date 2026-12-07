import { describe, expect, test } from 'vitest';

import {
  parseBackup,
  serializeBackup,
  toPurchaseRecord,
} from '@/purchases/domain/value-objects/purchase-backup.value-object';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import { createTestPurchase } from '../../test-purchases';

describe('respaldo de compras', () => {
  test('lee lo mismo que escribió', () => {
    const record = toPurchaseRecord(
      createTestPurchase({ number: 1, price: { amountCents: 1000, currency: 'CLP' } }),
      [30],
    );

    expect(record).toMatchObject({ product: 'Producto 1', store: 'Tienda 1' });
    expect(parseBackup(serializeBackup([record], '2026-06-01'))).toEqual([record]);
  });

  test('rechaza un archivo que no es JSON', () => {
    expect(() => parseBackup('hola')).toThrow(new ValidationError('Archivo JSON no válido'));
  });

  test.each(['null', '[]', '{"version":2,"purchases":[]}', '{"version":1}'])(
    'rechaza %s, que no es un respaldo',
    (content) => {
      expect(() => parseBackup(content)).toThrow(
        new ValidationError('El archivo no es un respaldo de Mis Garantías'),
      );
    },
  );
});
