import { describe, expect, test } from 'vitest';

import { Settings } from '@/settings/domain/entities/settings.entity';
import {
  toSettings,
  toSettingsRow,
  type SettingsRow,
} from '@/settings/infrastructure/mappers/settings.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

const row: SettingsRow = {
  id: 1,
  currency: 'MXN',
  locale: 'es-MX',
  reminder_offsets_days: '[30,7,1]',
  notifications_enabled: 1,
  theme: 'dark',
  expiring_threshold_days: 30,
  default_warranty_months: 24,
};

const settings = Settings.create({
  currency: 'MXN',
  locale: 'es-MX',
  reminderOffsetsDays: [30, 7, 1],
  notificationsEnabled: true,
  theme: 'dark',
  expiringThresholdDays: 30,
  defaultWarrantyMonths: 24,
});

describe('Settings Mapper', () => {
  test('convierte la fila en la entidad', () => {
    expect(toSettings(row)).toBeInstanceOf(Settings);
    expect(toSettings(row)).toEqual(settings);
  });

  test('convierte la entidad en la fila', () => {
    expect(toSettingsRow(settings)).toEqual(row);
  });

  test('convierte las notificaciones desactivadas y la lista de días vacía', () => {
    const disabledRow: SettingsRow = {
      ...row,
      reminder_offsets_days: '[]',
      notifications_enabled: 0,
    };
    const disabled = toSettings(disabledRow);

    expect(disabled.notificationsEnabled).toBe(false);
    expect(disabled.reminderOffsetsDays).toEqual([]);
    expect(toSettingsRow(disabled)).toEqual(disabledRow);
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toSettings({ ...row, reminder_offsets_days: '[-1]' })).toThrow(
      new ValidationError(
        'Los días de recordatorio deben ser números enteros mayores o iguales a 0',
      ),
    );
  });
});
