import { View } from 'react-native';

import {
  getCoverageProgress,
  getDaysLeft,
  getPurchaseStatus,
  type Purchase,
} from '@/purchases/domain/entities/purchase.entity';
import { StatusBadge } from '@/purchases/presentation/components/status-badge.component';
import {
  formatDueLong,
  getWarrantyLabel,
  warrantyColors,
} from '@/purchases/presentation/formatters/purchase.formatter';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { DashedButton } from '@/shared/presentation/components/button.component';
import { Card } from '@/shared/presentation/components/card.component';
import { Text } from '@/shared/presentation/components/text.component';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

interface CoverageCardProps {
  purchase: Purchase;
  today: IsoDate;
  thresholdDays: number;
  onExtend: () => void;
}

// Vencimiento, línea de tiempo con el día de hoy y las garantías que la forman.
export function CoverageCard({ purchase, today, thresholdDays, onExtend }: CoverageCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { warranties, currentWarranty } = purchase;
  const todayPosition = `${getCoverageProgress(purchase, today) * 100}%` as const;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.endDate}>
          <Text size={13} color="textMuted">
            Vence el
          </Text>
          <Text font="displaySemiBold" size={22}>
            {formatDate(currentWarranty.endDate)}
          </Text>
        </View>
        <StatusBadge size="large" status={getPurchaseStatus(purchase, today, thresholdDays)} />
      </View>
      <View style={styles.timeline}>
        <View style={styles.bars}>
          {warranties.map(({ id, type, durationMonths }) => (
            <View
              key={id}
              style={[
                styles.bar,
                { flex: durationMonths, backgroundColor: colors[warrantyColors[type]] },
              ]}
            />
          ))}
        </View>
        <Text font="monoMedium" size={10} style={[styles.todayLabel, { left: todayPosition }]}>
          HOY
        </Text>
        <View style={[styles.todayLine, { left: todayPosition }]} />
      </View>
      <Text font="mono" size={13} color="textSecondary">
        {formatDueLong(getDaysLeft(purchase, today))}
      </Text>
      <View style={styles.warranties}>
        {warranties.map((warranty) => (
          <View key={warranty.id} style={styles.warranty}>
            <View
              style={[styles.dot, { backgroundColor: colors[warrantyColors[warranty.type]] }]}
            />
            <View style={styles.warrantyTexts}>
              <Text font="sansMedium" size={14}>
                {getWarrantyLabel(warranty)}
              </Text>
              <Text font="mono" size={12} color="textMuted">
                {formatDate(warranty.startDate)} → {formatDate(warranty.endDate)}
              </Text>
            </View>
            <Text font="monoMedium" size={13}>
              +{warranty.durationMonths} m
            </Text>
          </View>
        ))}
      </View>
      <DashedButton label="Extender garantía" icon="add" onPress={onExtend} />
    </Card>
  );
}

const useStyles = createThemedStyles((colors) => ({
  card: { gap: 14, padding: 18, borderRadius: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  endDate: { gap: 4 },
  timeline: { paddingTop: 14 },
  bars: { flexDirection: 'row', gap: 3, height: 12 },
  bar: { borderRadius: 4 },
  todayLabel: { position: 'absolute', top: 0, transform: [{ translateX: '-50%' }] },
  todayLine: {
    position: 'absolute',
    top: 13,
    bottom: -4,
    width: 2,
    marginLeft: -1,
    backgroundColor: colors.text,
  },
  warranties: { borderTopWidth: 1, borderTopColor: colors.cardBorder },
  warranty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  warrantyTexts: { flex: 1, gap: 1 },
  dot: { width: 10, height: 10, borderRadius: 3 },
}));
