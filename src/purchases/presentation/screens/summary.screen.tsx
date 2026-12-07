import { router } from 'expo-router';
import { View } from 'react-native';

import { getDaysLeft } from '@/purchases/domain/entities/purchase.entity';
import { sortByDueDate } from '@/purchases/domain/value-objects/purchase-filters.value-object';
import { summarizePurchases } from '@/purchases/domain/value-objects/purchase-summary.value-object';
import { EmptyMessage } from '@/purchases/presentation/components/empty-message.component';
import { PurchaseRow } from '@/purchases/presentation/components/purchase-row.component';
import { SummaryCard } from '@/purchases/presentation/components/summary-card.component';
import { usePurchases } from '@/purchases/presentation/hooks/use-purchases.hook';
import { useScheduledReminders } from '@/purchases/presentation/hooks/use-reminders.hook';
import { usePurchaseFilters } from '@/purchases/presentation/state/purchase-filters.state';
import { useSettings } from '@/settings/presentation/hooks/use-settings.hook';
import { TextButton } from '@/shared/presentation/components/button.component';
import { Card } from '@/shared/presentation/components/card.component';
import { IconText } from '@/shared/presentation/components/icon-text.component';
import { ScrollScreen } from '@/shared/presentation/components/screen.component';
import { Overline, ScreenTitle, Text } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { TabBarSpace, type ThemeColor } from '@/shared/presentation/constants/theme.constants';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useToday } from '@/shared/presentation/hooks/use-today.hook';

const maxUpcoming = 5;

export function SummaryScreen() {
  const styles = useStyles();
  const today = useToday();
  const { currency, expiringThresholdDays: thresholdDays } = useSettings();
  const { purchases, isPending } = usePurchases();
  const reminders = useScheduledReminders();
  const updateFilters = usePurchaseFilters((state) => state.update);

  const summary = summarizePurchases(purchases, reminders, { today, thresholdDays, currency });
  const upcoming = sortByDueDate(purchases, today)
    .filter((purchase) => getDaysLeft(purchase, today) >= 0)
    .slice(0, maxUpcoming);

  const showAll = () => {
    updateFilters({ status: undefined });
    router.navigate('/purchases');
  };

  return (
    <ScrollScreen gap={18} bottom={TabBarSpace}>
      <View style={styles.header}>
        <Overline size={12}>{formatDate(today)}</Overline>
        <ScreenTitle>Tus garantías</ScreenTitle>
      </View>
      <SummaryCard summary={summary} />
      <View style={styles.stats}>
        <Stat
          icon="calendar"
          value={summary.expiringThisMonth}
          label="vencen este mes"
          color="warning"
        />
        <Stat
          icon="reminder"
          value={summary.upcomingReminders}
          label="avisos en los próximos 30 días"
        />
      </View>
      <View style={styles.sectionHeader}>
        <Text accessibilityRole="header" font="displaySemiBold" size={19}>
          Próximos vencimientos
        </Text>
        <TextButton label="Ver todas" onPress={showAll} style={styles.showAll} />
      </View>
      {upcoming.length > 0 && (
        <Card>
          {upcoming.map((purchase, index) => (
            <PurchaseRow
              key={purchase.product.id}
              variant="list"
              purchase={purchase}
              today={today}
              thresholdDays={thresholdDays}
              isLast={index === upcoming.length - 1}
            />
          ))}
        </Card>
      )}
      {!isPending && upcoming.length === 0 && (
        <EmptyMessage icon="empty">
          {summary.total === 0
            ? 'Aún no tienes compras. Toca + para registrar la primera.'
            : 'No tienes garantías vigentes.'}
        </EmptyMessage>
      )}
    </ScrollScreen>
  );
}

interface StatProps {
  icon: IconName;
  value: number;
  label: string;
  color?: ThemeColor;
}

function Stat({ icon, value, label, color }: StatProps) {
  const styles = useStyles();

  return (
    <Card style={styles.stat}>
      <IconText icon={icon} font="monoMedium" size={32} color={color} style={styles.statValue}>
        {value}
      </IconText>
      <Text size={13} color="textSecondary">
        {label}
      </Text>
    </Card>
  );
}

const useStyles = createThemedStyles(() => ({
  header: { gap: 2 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, gap: 6, padding: 16 },
  statValue: { lineHeight: 32 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  showAll: { paddingVertical: 6 },
}));
