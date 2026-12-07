import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/shared/presentation/components/text.component';
import type { FontName, ThemeColor } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({ label, style, disabled, ...props }: ButtonProps) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [styles.primary, (pressed || disabled) && styles.dimmed, style]}
      {...props}>
      <Text font="sansMedium" size={16} color="onInk">
        {label}
      </Text>
    </Pressable>
  );
}

// Botón de borde punteado, para agregar algo que falta.
export function DashedButton({
  label,
  font = 'sansMedium',
  color = 'text',
  style,
  ...props
}: ButtonProps & { font?: FontName; color?: ThemeColor }) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.dashed, pressed && styles.dimmed, style]}
      {...props}>
      <Text font={font} size={14} color={color}>
        {label}
      </Text>
    </Pressable>
  );
}

export function TextButton({
  label,
  font = 'sansMedium',
  size = 14,
  color = 'accent',
  style,
  ...props
}: ButtonProps & { font?: FontName; size?: number; color?: ThemeColor }) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      style={({ pressed }) => [pressed && styles.dimmed, style]}
      {...props}>
      <Text font={font} size={size} color={color}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  primary: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashed: {
    height: 44,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.dashedBorder,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: { opacity: 0.6 },
}));
