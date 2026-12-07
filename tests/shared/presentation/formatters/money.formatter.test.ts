import { describe, expect, test } from 'vitest';

import { formatMoney, parseMoney } from '@/shared/presentation/formatters/money.formatter';

describe('formatMoney', () => {
  test.each([
    [129999000, 'CLP', '$1.299.990'],
    [129999000, 'USD', 'US$1,299,990'],
    [1250, 'USD', 'US$12.50'],
    [1205, 'EUR', '€12,05'],
    [0, 'CLP', '$0'],
  ] as const)('%i centavos de %s son %s', (amountCents, currency, text) => {
    expect(formatMoney({ amountCents, currency })).toBe(text);
  });
});

describe('parseMoney', () => {
  test.each([
    ['34990', 'CLP', 3499000],
    ['$34.990', 'CLP', 3499000],
    ['34.99', 'CLP', 349900],
    ['1,299.5', 'USD', 129950],
    ['1.299,50', 'EUR', 129950],
    ['1,299', 'USD', 129900],
    ['', 'CLP', 0],
    ['abc', 'USD', 0],
  ] as const)('lee "%s" en %s como %i centavos', (text, currency, amountCents) => {
    expect(parseMoney(text, currency)).toEqual({ amountCents, currency });
  });
});
