import type { PropsWithChildren } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { Icon } from '@/shared/presentation/components/icon.component';
import { IconText } from '@/shared/presentation/components/icon-text.component';
import { Text } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { Fonts } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

interface FieldProps {
  label: string;
  icon?: IconName;
  error?: string;
}

export function Field({ label, icon, error, children }: PropsWithChildren<FieldProps>) {
  return (
    <View style={{ gap: 6 }}>
      <IconText
        icon={icon}
        iconSize={16}
        gap={6}
        font="sansMedium"
        size={13}
        color="textSecondary">
        {label}
      </IconText>
      {children}
      <FieldError message={error} />
    </View>
  );
}

// Sin error ocupa el lugar vacío del prototipo, para que los campos conserven su separación.
export function FieldError({ message }: { message?: string }) {
  const { colors } = useTheme();

  return (
    <View style={[{ flexDirection: 'row', gap: 6 }, !message && { height: 0 }]}>
      {message !== undefined && <Icon name="error" size={16} color={colors.danger} />}
      <Text accessibilityLiveRegion="polite" size={12.5} color="danger" style={{ flexShrink: 1 }}>
        {message}
      </Text>
    </View>
  );
}

export function TextField({ label, icon, error, ...props }: TextInputProps & FieldProps) {
  const { colors } = useTheme();
  const styles = useFieldStyles();

  return (
    <Field label={label} icon={icon} error={error}>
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
