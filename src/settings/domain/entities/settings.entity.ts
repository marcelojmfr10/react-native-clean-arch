import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseDurationMonths } from '@/shared/domain/value-objects/duration-months.value-object';
import { parseCurrencyCode, type CurrencyCode } from '@/shared/domain/value-objects/money.value-object';

const themes = ['system', 'light', 'dark'] as const;
export type Theme = (typeof themes)[number];

export interface CreateSettingsData {
  currency: CurrencyCode;
  locale: string;
  reminderOffsetsDays: readonly number[];
  notificationsEnabled: boolean;
  theme: Theme;
  expiringThresholdDays: number;
  defaultWarrantyMonths: number;
}

const isWholeDays = (days: number) => Number.isInteger(days) && days >= 0;

// Configuración única de la app: no tiene id ni relaciones.
export class Settings {
  readonly currency: CurrencyCode;
  readonly locale: string;
  // Días antes del vencimiento en los que se avisa, por ejemplo [30, 7].
  readonly reminderOffsetsDays: readonly number[];
  readonly notificationsEnabled: boolean;
  readonly theme: Theme;
  // Días restantes a partir de los cuales una garantía está por vencer.
  readonly expiringThresholdDays: number;
  // Duración que se propone al registrar una compra.
  readonly defaultWarrantyMonths: number;

  private constructor(settings: CreateSettingsData) {
    this.currency = settings.currency;
    this.locale = settings.locale;
    this.reminderOffsetsDays = Object.freeze([...settings.reminderOffsetsDays]);
    this.notificationsEnabled = settings.notificationsEnabled;
    this.theme = settings.theme;
    this.expiringThresholdDays = settings.expiringThresholdDays;
    this.defaultWarrantyMonths = settings.defaultWarrantyMonths;

    Object.freeze(this);
  }

  static create(input: CreateSettingsData): Settings {
    const { reminderOffsetsDays, notificationsEnabled, theme, expiringThresholdDays } = input;
    const cleanLocale = input.locale.trim();

    if (!cleanLocale) throw new ValidationError('El locale es obligatorio');

    if (!reminderOffsetsDays.every(isWholeDays))
      throw new ValidationError(
        'Los días de recordatorio deben ser números enteros mayores o iguales a 0',
      );

    if (!themes.includes(theme)) throw new ValidationError(`El tema ${theme} no es válido`);

    if (!isWholeDays(expiringThresholdDays))
      throw new ValidationError(
        'El expiringThresholdDays debe ser un número entero mayor o igual a 0',
      );

    return new Settings({
      currency: parseCurrencyCode(input.currency),
      locale: cleanLocale,
      reminderOffsetsDays,
      notificationsEnabled,
      theme,
      expiringThresholdDays,
      defaultWarrantyMonths: parseDurationMonths(
        input.defaultWarrantyMonths,
        'defaultWarrantyMonths',
      ),
    });
  }

  // La que se usa mientras el usuario no haya guardado la suya.
  static createDefault(): Settings {
    return Settings.create({
      currency: 'CLP',
      locale: 'es-CL',
      reminderOffsetsDays: [30, 7],
      notificationsEnabled: true,
      theme: 'system',
      expiringThresholdDays: 30,
      defaultWarrantyMonths: 12,
    });
  }
}
