import { ValidationError } from '@/shared/domain/errors/domain.errors';

const minDurationMonths = 1;
const maxDurationMonths = 240;

export function parseDurationMonths(months: number, field = 'durationMonths'): number {
  if (!Number.isInteger(months) || months < minDurationMonths || months > maxDurationMonths)
    throw new ValidationError(
      `El ${field} debe ser un número entero entre ${minDurationMonths} y ${maxDurationMonths}`,
    );

  return months;
}
