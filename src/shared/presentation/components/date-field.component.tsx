import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable } from 'react-native';

import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { DateFieldProps } from '@/shared/presentation/components/date-field.types';
import { Text } from '@/shared/presentation/components/text.component';
import { Field, useFieldStyles } from '@/shared/presentation/components/text-field.component';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

// El selector trabaja con la hora local. Se usa el mediodía para que el día no cambie.
function toLocalDate(date: IsoDate): Date {
  const [year, month, day] = date.split('-').map(Number);

  return new Date(year, month - 1, day, 12);
}

function toIsoDate(date: Date): IsoDate {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

// En Android el calendario es un diálogo; en iOS se despliega bajo el campo.
export function DateField({ label, icon, error, value, max, onChange }: DateFieldProps) {
  const styles = useFieldStyles();
  const { colors, scheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const text = value.split('-').reverse().join('/');

  return (
    <Field label={label} icon={icon} error={error}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${text}`}
        onPress={() => setIsOpen(!isOpen)}
        style={[styles.input, { justifyContent: 'center' }, error && styles.invalid]}>
        <Text size={16}>{text}</Text>
      </Pressable>
      {isOpen && (
        <DateTimePicker
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          presentation="dialog"
          locale="es"
          positiveButton={{ label: 'Aceptar' }}
          negativeButton={{ label: 'Cancelar' }}
          accentColor={colors.accent}
          themeVariant={scheme}
          value={toLocalDate(value)}
          maximumDate={toLocalDate(max)}
          onValueChange={(_event, date) => {
            setIsOpen(false);
            onChange(toIsoDate(date));
          }}
          onDismiss={() => setIsOpen(false)}
        />
      )}
    </Field>
  );
}
