import { StyleSheet } from 'react-native';

import type { DateFieldProps } from '@/shared/presentation/components/date-field.types';
import { Field, useFieldStyles } from '@/shared/presentation/components/text-field.component';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

// En web se usa el selector de fecha del navegador.
export function DateField({ label, icon, error, value, max, onChange }: DateFieldProps) {
  const styles = useFieldStyles();
  const { scheme } = useTheme();
  const { paddingHorizontal, ...input } = {
    ...StyleSheet.flatten(styles.input),
    ...(error && StyleSheet.flatten(styles.invalid)),
  };

  return (
    <Field label={label} icon={icon} error={error}>
      <input
        type="date"
        aria-label={label}
        value={value}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        style={{
          ...(input as React.CSSProperties),
          padding: `0 ${Number(paddingHorizontal)}px`,
          borderStyle: 'solid',
          boxSizing: 'border-box',
          colorScheme: scheme,
        }}
      />
    </Field>
  );
}
