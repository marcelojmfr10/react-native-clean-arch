import { View } from 'react-native';

import { statusAppearance } from '@/purchases/presentation/formatters/purchase.formatter';
import { Text } from '@/shared/presentation/components/text.component';
import { useTheme } from '@/shared/presentation/providers/theme.provider';
import type { WarrantyStatus } from '@/warranties/domain/entities/warranty.entity';

export function StatusBadge({
  status,
  size = 'small',
}: {
  status: WarrantyStatus;
  size?: 'small' | 'large';
}) {
  const { colors } = useTheme();
  const { label, color, background } = statusAppearance[status];
  const isLarge = size === 'large';

  return (
    <View
      style={{
        paddingVertical: isLarge ? 4 : 3,
        paddingHorizontal: isLarge ? 8 : 7,
        borderRadius: isLarge ? 7 : 6,
        backgroundColor: colors[background],
      }}>
      <Text font="monoMedium" size={isLarge ? 12 : 11} color={color}>
        {label}
      </Text>
    </View>
  );
}
