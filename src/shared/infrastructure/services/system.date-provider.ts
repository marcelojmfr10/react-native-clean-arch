import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';

export class SystemDateProvider implements DateProvider {
  today(): IsoDate {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
  }
}
