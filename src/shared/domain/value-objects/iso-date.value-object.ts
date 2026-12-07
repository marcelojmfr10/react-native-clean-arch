import { ValidationError } from '@/shared/domain/errors/domain.errors';

// Fecha de calendario 'YYYY-MM-DD', sin hora. Al tener ancho fijo, se compara con < y >.
export type IsoDate = string;

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const millisecondsPerDay = 24 * 60 * 60 * 1000;

// Se calcula siempre en UTC para que la zona horaria del dispositivo no mueva el día.
function toUtcDate(date: IsoDate): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

function fromUtcDate(date: Date): IsoDate {
  const year = date.getUTCFullYear();

  if (Number.isNaN(year) || year < 0 || year > 9999)
    throw new ValidationError('La fecha calculada está fuera de rango');

  return date.toISOString().slice(0, 10);
}

function isIsoDate(value: string): boolean {
  if (!isoDatePattern.test(value)) return false;

  const date = toUtcDate(value);

  // Descarta días inexistentes como 2026-02-30, que Date puede mover al mes siguiente.
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseIsoDate(value: string, field: string): IsoDate {
  if (!isIsoDate(value))
    throw new ValidationError(`El campo ${field} debe ser una fecha válida con formato YYYY-MM-DD`);

  return value;
}

// Si el mes de destino no tiene ese día, usa su último día: 2026-01-31 + 1 mes = 2026-02-28.
export function addMonths(date: IsoDate, months: number): IsoDate {
  const result = toUtcDate(date);
  const day = result.getUTCDate();

  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);

  const lastDayOfMonth = new Date(result);
  lastDayOfMonth.setUTCMonth(lastDayOfMonth.getUTCMonth() + 1, 0);

  result.setUTCDate(Math.min(day, lastDayOfMonth.getUTCDate()));

  return fromUtcDate(result);
}

export function subtractDays(date: IsoDate, days: number): IsoDate {
  const result = toUtcDate(date);
  result.setUTCDate(result.getUTCDate() - days);

  return fromUtcDate(result);
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return (toUtcDate(to).getTime() - toUtcDate(from).getTime()) / millisecondsPerDay;
}
