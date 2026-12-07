import { ValidationError } from '@/shared/domain/errors/domain.errors';

const currencyCodes = ['MXN', 'USD', 'EUR', 'COP', 'ARS', 'CLP', 'PEN'] as const;
export type CurrencyCode = (typeof currencyCodes)[number];

export interface Money {
  readonly amountCents: number;
  readonly currency: CurrencyCode;
}

export function parseCurrencyCode(currency: CurrencyCode): CurrencyCode {
  if (!currencyCodes.includes(currency))
    throw new ValidationError(`La moneda ${currency} no es válida`);

  return currency;
}

export function createMoney({ amountCents, currency }: Money): Money {
  if (!Number.isSafeInteger(amountCents))
    throw new ValidationError('El monto debe ser un número entero de centavos');

  return Object.freeze({ amountCents, currency: parseCurrencyCode(currency) });
}
