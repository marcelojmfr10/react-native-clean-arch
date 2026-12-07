import { describe, expect, test } from 'vitest';

import { ValidationError } from '@/shared/domain/errors/domain.errors';
import {
  addMonths,
  daysBetween,
  parseIsoDate,
  subtractDays,
} from '@/shared/domain/value-objects/iso-date.value-object';

const outOfRangeError = new ValidationError('La fecha calculada está fuera de rango');

describe('parseIsoDate', () => {
  test.each(['2026-01-15', '2026-12-31', '2024-02-29', '2000-02-29'])(
    'acepta la fecha %s',
    (date) => {
      expect(parseIsoDate(date, 'createdAt')).toBe(date);
    },
  );

  test.each([
    '',
    'abc',
    '15/01/2026',
    '2026-1-5',
    ' 2026-01-15',
    '2026-01-15T00:00:00.000Z',
    '2026-00-10',
    '2026-13-01',
    '2026-01-00',
    '2026-01-32',
    '2026-02-30',
    '2026-04-31',
    '2026-02-29',
    '1900-02-29',
  ])('rechaza la fecha %j', (date) => {
    expect(() => parseIsoDate(date, 'createdAt')).toThrow(
      new ValidationError('El campo createdAt debe ser una fecha válida con formato YYYY-MM-DD'),
    );
  });
});

describe('addMonths', () => {
  test.each([
    ['2026-01-15', 0, '2026-01-15'],
    ['2026-01-15', 1, '2026-02-15'],
    ['2026-12-15', 1, '2027-01-15'],
    ['2026-01-15', 24, '2028-01-15'],
    ['2026-01-31', 1, '2026-02-28'],
    ['2024-01-31', 1, '2024-02-29'],
    ['2026-03-31', 1, '2026-04-30'],
    ['2026-01-31', 2, '2026-03-31'],
    ['2024-02-29', 12, '2025-02-28'],
    ['2024-02-29', 48, '2028-02-29'],
  ])('%s + %d meses = %s', (date, months, expected) => {
    expect(addMonths(date, months)).toBe(expected);
  });

  test('rechaza un resultado posterior al año 9999', () => {
    expect(() => addMonths('9999-12-01', 1)).toThrow(outOfRangeError);
  });
});

describe('subtractDays', () => {
  test.each([
    ['2026-01-15', 0, '2026-01-15'],
    ['2026-01-15', 14, '2026-01-01'],
    ['2026-01-01', 1, '2025-12-31'],
    ['2026-03-01', 1, '2026-02-28'],
    ['2024-03-01', 1, '2024-02-29'],
  ])('%s - %d días = %s', (date, days, expected) => {
    expect(subtractDays(date, days)).toBe(expected);
  });

  test.each([
    { description: 'anterior al año 0', days: 1 },
    { description: 'que Date no puede representar', days: Number.MAX_SAFE_INTEGER },
  ])('rechaza un resultado $description', ({ days }) => {
    expect(() => subtractDays('0000-01-01', days)).toThrow(outOfRangeError);
  });
});

describe('daysBetween', () => {
  test.each([
    ['2026-01-15', '2026-01-15', 0],
    ['2026-01-15', '2026-01-16', 1],
    ['2026-01-16', '2026-01-15', -1],
    ['2026-01-01', '2027-01-01', 365],
    ['2024-01-01', '2025-01-01', 366],
  ])('de %s a %s hay %d días', (from, to, expected) => {
    expect(daysBetween(from, to)).toBe(expected);
  });
});
