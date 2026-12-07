import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';

export interface DateProvider {
  // Día actual en la zona horaria del usuario, no en UTC.
  today(): IsoDate;
}
