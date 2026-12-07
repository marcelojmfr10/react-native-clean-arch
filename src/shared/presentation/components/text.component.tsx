import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import {
  Fonts,
  type FontName,
  type ThemeColor,
} from '@/shared/presentation/constants/theme.constants';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

export interface TextProps extends NativeTextProps {
  font?: FontName;
  size?: number;
  color?: ThemeColor;
}

export function Text({ font = 'sans', size = 15, color = 'text', style, ...props }: TextProps) {
  const { colors } = useTheme();

  return (
    <NativeText
      style={[{ fontFamily: Fonts[font], fontSize: size, color: colors[color] }, style]}
      {...props}
    />
  );
}

export function ScreenTitle({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      font="display"
      size={34}
      style={{ lineHeight: 35.7, letterSpacing: -0.68 }}>
      {children}
    </Text>
  );
}

// Rótulo en mayúsculas sobre una sección.
export function Overline({ size = 11, color = 'textMuted', style, ...props }: TextProps) {
  return (
    <Text
      font="monoMedium"
      size={size}
      color={color}
      style={[{ textTransform: 'uppercase', letterSpacing: size * 0.06 }, style]}
      {...props}
    />
  );
}
