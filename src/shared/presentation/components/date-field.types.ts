import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';

export interface DateFieldProps {
  label: string;
  error?: string;
  value: IsoDate;
  // Último día que se puede elegir.
  max: IsoDate;
  onChange: (value: IsoDate) => void;
}
