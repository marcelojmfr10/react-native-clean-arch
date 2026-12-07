import type { PropsWithChildren } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { Text } from '@/shared/presentation/components/text.component';
import { Fonts } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

export function Field({ label, error, children }: PropsWithChildren<{ label: string; error?: string }>) {
  return (
    <View style={{ gap: 6 }}>
      <Text font="sansMedium" size={13} color="textSecondary">
        {label}
      </Text>
      {children}
      <FieldError message={error} />
    </View>
  );
}

// Sin error ocupa el lugar vacío del prototipo, para que los campos conserven su separación.
export function FieldError({ message }: { message?: string }) {
  return (
    <Text accessibilityLiveRegion="polite" size={12.5} color="danger" style={!message && { height: 0 }}>
      {message}
    </Text>
  );
}

export function TextField({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const { colors } = useTheme();
  const styles = useFieldStyles();

  return (
    <Field label={label} error={error}>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, error && styles.invalid]}
        {...props}
      />
    </Field>
  );
}

export const useFieldStyles = createThemedStyles((colors) => ({
  input: {
    height: 48,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    backgroundColor: colors.card,
    color: colors.text,
    fontFamily: Fonts.sans,
    fontSize: 16,
    outlineWidth: 0,
  },
  invalid: { borderColor: colors.dangerBorder },
}));
