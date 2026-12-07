import { Settings, type Theme } from '@/settings/domain/entities/settings.entity';
import type { CurrencyCode } from '@/shared/domain/value-objects/money.value-object';

// Fila de la tabla settings. Es un type y no una interface para poder pasarla a upsertRow.
export type SettingsRow = {
  id: number;
  currency: CurrencyCode;
  locale: string;
  // Lista de números en JSON, por ejemplo '[30,7,1]'.
  reminder_offsets_days: string;
  notifications_enabled: number;
  theme: Theme;
  expiring_threshold_days: number;
  default_warranty_months: number;
};

// La tabla solo admite esta fila.
const settingsRowId = 1;

export function toSettings(row: SettingsRow): Settings {
  return Settings.create({
    currency: row.currency,
    locale: row.locale,
    reminderOffsetsDays: JSON.parse(row.reminder_offsets_days),
    notificationsEnabled: row.notifications_enabled === 1,
    theme: row.theme,
    expiringThresholdDays: row.expiring_threshold_days,
    defaultWarrantyMonths: row.default_warranty_months,
  });
}

export function toSettingsRow(settings: Settings): SettingsRow {
  return {
    id: settingsRowId,
    currency: settings.currency,
    locale: settings.locale,
    reminder_offsets_days: JSON.stringify(settings.reminderOffsetsDays),
    notifications_enabled: settings.notificationsEnabled ? 1 : 0,
    theme: settings.theme,
    expiring_threshold_days: settings.expiringThresholdDays,
    default_warranty_months: settings.defaultWarrantyMonths,
  };
}
