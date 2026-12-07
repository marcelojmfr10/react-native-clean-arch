import { describe, expect, test } from 'vitest';

import {
  Settings,
  type CreateSettingsData,
  type Theme,
} from '@/settings/domain/entities/settings.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';
import type { CurrencyCode } from '@/shared/domain/value-objects/money.value-object';

const validData: CreateSettingsData = {
  currency: 'MXN',
  locale: 'es-MX',
  reminderOffsetsDays: [30, 7, 1],
  notificationsEnabled: true,
  theme: 'system',
  expiringThresholdDays: 30,
  defaultWarrantyMonths: 12,
};

describe('Settings Entity', () => {
  test('crea la configuración con los datos recibidos', () => {
    const settings = Settings.create(validData);

    expect(settings).toBeInstanceOf(Settings);
    expect({ ...settings }).toEqual(validData);
  });

  test('ofrece una configuración por defecto', () => {
    expect({ ...Settings.createDefault() }).toEqual({
      ...validData,
      currency: 'CLP',
      locale: 'es-CL',
      reminderOffsetsDays: [30, 7],
    });
  });

  test('conserva las notificaciones desactivadas', () => {
    expect(
      Settings.create({ ...validData, notificationsEnabled: false }).notificationsEnabled,
    ).toBe(false);
  });

  test('quita los espacios sobrantes del locale', () => {
    expect(Settings.create({ ...validData, locale: '  es-MX  ' }).locale).toBe('es-MX');
  });

  test.each(['', '   '])('rechaza el locale vacío %j', (locale) => {
    expect(() => Settings.create({ ...validData, locale })).toThrow(
      new ValidationError('El locale es obligatorio'),
    );
  });

  test('rechaza una moneda desconocida', () => {
    expect(() => Settings.create({ ...validData, currency: 'XXX' as CurrencyCode })).toThrow(
      new ValidationError('La moneda XXX no es válida'),
    );
  });

  test.each<Theme>(['system', 'light', 'dark'])('acepta el tema %j', (theme) => {
    expect(Settings.create({ ...validData, theme }).theme).toBe(theme);
  });

  test('rechaza un tema desconocido', () => {
    expect(() => Settings.create({ ...validData, theme: 'blue' as Theme })).toThrow(
      new ValidationError('El tema blue no es válido'),
    );
  });

  test.each([{ offsets: [] }, { offsets: [0] }, { offsets: [60, 15] }])(
    'acepta los días de recordatorio $offsets',
    ({ offsets }) => {
      expect(
        Settings.create({ ...validData, reminderOffsetsDays: offsets }).reminderOffsetsDays,
      ).toEqual(offsets);
    },
  );

  test.each([{ offsets: [-1] }, { offsets: [30, 1.5] }, { offsets: [Number.NaN] }])(
    'rechaza los días de recordatorio $offsets',
    ({ offsets }) => {
      expect(() => Settings.create({ ...validData, reminderOffsetsDays: offsets })).toThrow(
        new ValidationError(
          'Los días de recordatorio deben ser números enteros mayores o iguales a 0',
        ),
      );
    },
  );

  test('acepta un umbral de vencimiento de 0 días', () => {
    expect(
      Settings.create({ ...validData, expiringThresholdDays: 0 }).expiringThresholdDays,
    ).toBe(0);
  });

  test.each([-1, 1.5, Number.NaN])(
    'rechaza un umbral de vencimiento de %d días',
    (expiringThresholdDays) => {
      expect(() => Settings.create({ ...validData, expiringThresholdDays })).toThrow(
        new ValidationError('El expiringThresholdDays debe ser un número entero mayor o igual a 0'),
      );
    },
  );

  test('rechaza una garantía por defecto de 0 meses', () => {
    expect(() => Settings.create({ ...validData, defaultWarrantyMonths: 0 })).toThrow(
      new ValidationError('El defaultWarrantyMonths debe ser un número entero entre 1 y 240'),
    );
  });

  test('impide modificar sus datos en ejecución', () => {
    const settings = Settings.create(validData);

    expect(Reflect.set(settings, 'theme', 'dark')).toBe(false);
    expect(Reflect.set(settings.reminderOffsetsDays, 0, 99)).toBe(false);
    expect(settings.theme).toBe('system');
    expect(settings.reminderOffsetsDays).toEqual([30, 7, 1]);
  });

  test('no cambia sus días de recordatorio cuando se modifica la lista recibida', () => {
    const reminderOffsetsDays = [30, 7, 1];
    const settings = Settings.create({ ...validData, reminderOffsetsDays });

    reminderOffsetsDays.push(99);

    expect(settings.reminderOffsetsDays).toEqual([30, 7, 1]);
  });
});
