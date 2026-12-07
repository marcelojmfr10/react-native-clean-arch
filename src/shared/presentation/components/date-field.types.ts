import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { IconName } from '@/shared/presentation/constants/icon.constants';

export interface DateFieldProps {
  label: string;
  icon?: IconName;
  error?: string;
  value: IsoDate;
  // Último día que se puede elegir.
  max: IsoDate;
  onChange: (value: IsoDate) => void;
}
