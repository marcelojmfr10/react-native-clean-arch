import type { CurrencyCode, Money } from '@/shared/domain/value-objects/money.value-object';

interface CurrencyFormat {
  symbol: string;
  locale: string;
  thousands: '.' | ',';
  decimals: boolean;
}

const formats: Record<CurrencyCode, CurrencyFormat> = {
  CLP: { symbol: '$', locale: 'es-CL', thousands: '.', decimals: false },
  USD: { symbol: 'US$', locale: 'en-US', thousands: ',', decimals: true },
  EUR: { symbol: '€', locale: 'es-ES', thousands: '.', decimals: true },
  MXN: { symbol: 'MX$', locale: 'es-MX', thousands: ',', decimals: true },
  COP: { symbol: 'COL$', locale: 'es-CO', thousands: '.', decimals: true },
  ARS: { symbol: 'AR$', locale: 'es-AR', thousands: '.', decimals: true },
  PEN: { symbol: 'S/', locale: 'es-PE', thousands: ',', decimals: true },
};

export const getCurrencyLocale = (currency: CurrencyCode) => formats[currency].locale;

export const hasDecimals = (currency: CurrencyCode) => formats[currency].decimals;

// Los centavos solo se muestran si los hay: $1.299.990, US$12.50
export function formatMoney({ amountCents, currency }: Money): string {
  const { symbol, thousands } = formats[currency];
  const units = String(Math.trunc(amountCents / 100)).replace(/\B(?=(\d{3})+$)/g, thousands);
  const cents = amountCents % 100;
  const decimals = cents
    ? `${thousands === '.' ? ',' : '.'}${String(cents).padStart(2, '0')}`
    : '';

  return `${symbol}${units}${decimals}`;
}

// Lee lo que escribe el usuario, con o sin separadores de miles. Un punto o una coma seguidos de
// una o dos cifras al final son los centavos, si la moneda los usa. Sin cifras, devuelve 0.
export function parseMoney(text: string, currency: CurrencyCode): Money {
  const match = formats[currency].decimals ? /^(.*)[.,](\d{1,2})$/.exec(text.trim()) : null;
  const units = Number((match ? match[1] : text).replace(/\D/g, ''));
  const cents = Number((match ? match[2] : '').padEnd(2, '0'));

  return { amountCents: units * 100 + cents, currency };
}
