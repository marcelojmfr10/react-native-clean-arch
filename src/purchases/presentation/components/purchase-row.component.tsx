import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import {
  getDaysLeft,
  getPurchaseStatus,
  type Purchase,
} from '@/purchases/domain/entities/purchase.entity';
import { StatusBadge } from '@/purchases/presentation/components/status-badge.component';
import {
  formatDueShort,
  formatPrice,
  getCategoryIcon,
  getStoreName,
} from '@/purchases/presentation/formatters/purchase.formatter';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { Icon } from '@/shared/presentation/components/icon.component';
import { Text } from '@/shared/presentation/components/text.component';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';
import { getReadableColor } from '@/shared/presentation/utils/readable-color';

interface PurchaseRowProps {
  purchase: Purchase;
  today: IsoDate;
  thresholdDays: number;
  // card: tarjeta suelta con el precio. list: fila de una lista con el vencimiento.
  variant: 'card' | 'list';
  isLast?: boolean;
}

export function PurchaseRow({ purchase, today, thresholdDays, variant, isLast }: PurchaseRowProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { product, category, currentWarranty } = purchase;
  const isCard = variant === 'card';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/purchases/[id]', params: { id: product.id } })}
      style={({ pressed }) => [
        styles.row,
        isCard ? styles.card : !isLast && styles.divider,
        pressed && styles.pressed,
      ]}>
      <View style={styles.tile}>
        <Icon
          name={getCategoryIcon(category)}
          color={getReadableColor(category.color, colors.tile)}
        />
      </View>
      <View style={styles.description}>
        <Text font="sansMedium" numberOfLines={1}>
          {product.name}
        </Text>
        <Text size={12.5} color="textMuted" numberOfLines={isCard ? 1 : undefined}>
          {getStoreName(purchase)} ·{' '}
          {isCard ? formatPrice(purchase) : `vence ${formatDate(currentWarranty.endDate)}`}
        </Text>
      </View>
      <View style={styles.due}>
        <StatusBadge status={getPurchaseStatus(purchase, today, thresholdDays)} />
        <Text font="mono" size={12} color="textSecondary">
          {formatDueShort(getDaysLeft(purchase, today))}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  card: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  pressed: { backgroundColor: colors.background },
  tile: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.tile,
  },
  description: { flex: 1, gap: 2 },
  due: { alignItems: 'flex-end', gap: 4 },
}));
