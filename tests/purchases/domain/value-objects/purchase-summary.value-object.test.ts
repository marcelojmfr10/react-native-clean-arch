import { describe, expect, test } from 'vitest';

import { summarizePurchases } from '@/purchases/domain/value-objects/purchase-summary.value-object';

import { createReminder } from '../../../shared/infrastructure/sqlite/test-entities';
import { createTestPurchase } from '../../test-purchases';

const options = { today: '2026-06-01', thresholdDays: 30, currency: 'CLP' } as const;

describe('summarizePurchases', () => {
  test('sin compras, el total es 0 en la moneda pedida', () => {
    expect(summarizePurchases([], [], options)).toEqual({
      total: 0,
      countByStatus: { active: 0, expiring: 0, expired: 0 },
      protectedAmounts: [{ amountCents: 0, currency: 'CLP' }],
      expiringThisMonth: 0,
      upcomingReminders: 0,
    });
  });

  test('suma por moneda sin contar las vencidas', () => {
    const summary = summarizePurchases(
      [
        createTestPurchase({ number: 1, price: { amountCents: 500, currency: 'USD' } }),
        createTestPurchase({ number: 2, price: { amountCents: 1000, currency: 'CLP' } }),
        createTestPurchase({
          number: 3,
          purchaseDate: '2025-06-10',
          price: { amountCents: 2000, currency: 'CLP' },
        }),
        createTestPurchase({
          number: 4,
          purchaseDate: '2025-01-01',
          price: { amountCents: 9000, currency: 'CLP' },
        }),
      ],
      [],
      options,
    );

    expect(summary).toMatchObject({
      total: 4,
      countByStatus: { active: 2, expiring: 1, expired: 1 },
      protectedAmounts: [
        { amountCents: 3000, currency: 'CLP' },
        { amountCents: 500, currency: 'USD' },
      ],
      expiringThisMonth: 1,
    });
  });

  test('cuenta los avisos desde hoy hasta dentro de 30 días', () => {
    const reminders = ['2026-05-31', '2026-06-01', '2026-07-01', '2026-07-02'].map((fireAt) =>
      createReminder({ fireAt }),
    );

    expect(summarizePurchases([], reminders, options).upcomingReminders).toBe(2);
  });
});
