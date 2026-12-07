import { View } from 'react-native';

import type { PurchaseSummary } from '@/purchases/domain/value-objects/purchase-summary.value-object';
import { formatPurchaseCount } from '@/purchases/presentation/formatters/purchase.formatter';
import { Overline, Text } from '@/shared/presentation/components/text.component';
import { formatMoney } from '@/shared/presentation/formatters/money.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

export function SummaryCard({ summary }: { summary: PurchaseSummary }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { active, expiring, expired } = summary.countByStatus;
  const covered = active + expiring;
  const [mainAmount, ...otherAmounts] = summary.protectedAmounts;
  const bars = [
    { count: active, color: colors.green },
    { count: expiring, color: colors.amber },
    { count: expired, color: colors.coral },
  ];

  return (
    <View style={styles.card}>
      <Overline size={12} color="onInkMuted">
        Dinero protegido
      </Overline>
      <Text
        font="monoMedium"
        size={40}
        color="onInk"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.amount}>
        {formatMoney(mainAmount)}
      </Text>
      {otherAmounts.length > 0 && (
        <Text font="mono" size={14} color="onInkSecondary">
          + {otherAmounts.map(formatMoney).join(' + ')}
        </Text>
      )}
      <Text size={14} color="onInkSecondary">
        en {covered === 1 ? '1 garantía activa' : `${covered} garantías activas`} de{' '}
        {formatPurchaseCount(summary.total)}
      </Text>
      <View style={styles.bars}>
        {summary.total === 0 && <View style={[styles.bar, styles.emptyBar]} />}
        {bars.map(
          ({ count, color }) =>
            count > 0 && <View key={color} style={{ flex: count, backgroundColor: color }} />,
        )}
      </View>
      <View style={styles.legend}>
        <Text font="mono" size={12} color="onInkSecondary">
          ● {active} vigentes
        </Text>
        <Text font="mono" size={12} color="amber">
          ● {expiring} por vencer
        </Text>
        <Text font="mono" size={12} color="coral">
          ● {expired} vencidas
        </Text>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  card: { gap: 14, padding: 20, borderRadius: 22, backgroundColor: colors.ink },
  amount: { lineHeight: 40, letterSpacing: -1.2 },
  bars: { flexDirection: 'row', gap: 2, height: 8, borderRadius: 8, overflow: 'hidden' },
  bar: { flex: 1 },
  emptyBar: { backgroundColor: colors.textSecondary },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
}));
