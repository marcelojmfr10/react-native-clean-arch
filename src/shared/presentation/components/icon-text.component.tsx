import { View } from 'react-native';

import { Icon } from '@/shared/presentation/components/icon.component';
import { Text, type TextProps } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

interface IconTextProps extends TextProps {
  icon?: IconName;
  iconSize?: number;
  gap?: number;
}

// Texto con un icono de su mismo color a la izquierda. Sin icono es un texto normal.
export function IconText({ icon, iconSize = 20, gap = 8, style, ...props }: IconTextProps) {
  const { colors } = useTheme();

  if (!icon) return <Text style={style} {...props} />;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap }}>
      <Icon name={icon} size={iconSize} color={colors[props.color ?? 'text']} />
      <Text style={[{ flexShrink: 1 }, style]} {...props} />
    </View>
  );
}
