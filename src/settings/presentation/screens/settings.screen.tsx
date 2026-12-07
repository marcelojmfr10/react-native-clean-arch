import type { PropsWithChildren } from 'react';
import { Pressable, View } from 'react-native';

import { formatPurchaseCount } from '@/purchases/presentation/formatters/purchase.formatter';
import { useBackup } from '@/purchases/presentation/hooks/use-backup.hook';
import { usePurchases } from '@/purchases/presentation/hooks/use-purchases.hook';
import { reminderOffsetOptions } from '@/reminders/domain/entities/reminder.entity';
import { useSettings, useUpdateSettings } from '@/settings/presentation/hooks/use-settings.hook';
import type { CurrencyCode } from '@/shared/domain/value-objects/money.value-object';
import { Card } from '@/shared/presentation/components/card.component';
import { IconText } from '@/shared/presentation/components/icon-text.component';
import {
  SegmentedControl,
  type Option,
} from '@/shared/presentation/components/option-picker.component';
import { ScrollScreen } from '@/shared/presentation/components/screen.component';
import { SwitchRow } from '@/shared/presentation/components/switch-row.component';
import { Overline, ScreenTitle, Text } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import {
  TabBarSpace,
  type ColorScheme,
  type ThemeColor,
} from '@/shared/presentation/constants/theme.constants';
import { formatMoney, getCurrencyLocale } from '@/shared/presentation/formatters/money.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';
import { confirm } from '@/shared/presentation/utils/confirm';

const currencyOptions = (['CLP', 'USD', 'EUR', 'MXN'] as const).map(
  (value): Option<CurrencyCode> => ({ value, label: value }),
);
const themeOptions: Option<ColorScheme>[] = [
  { value: 'light', label: 'Claro', icon: 'light' },
  { value: 'dark', label: 'Oscuro', icon: 'dark' },
];
const monthOptions = [6, 12, 24, 36].map((value) => ({ value, label: `${value} meses` }));
const sampleAmountCents = 129999000;

export function SettingsScreen() {
  const { scheme } = useTheme();
  const { currency, defaultWarrantyMonths, reminderOffsetsDays } = useSettings();
  const updateSettings = useUpdateSettings();
  const { purchases } = usePurchases();
  const { createBackup, restoreBackup, loadSamples } = useBackup();
  const isBusy = createBackup.isPending || restoreBackup.isPending || loadSamples.isPending;

  const toggleOffset = (offsetDays: number) =>
    updateSettings({
      reminderOffsetsDays: reminderOffsetsDays.includes(offsetDays)
        ? reminderOffsetsDays.filter((other) => other !== offsetDays)
        : [...reminderOffsetsDays, offsetDays],
    });

  // Las dos formas de restaurar borran las compras actuales.
  const replacePurchases = async (title: string, replace: () => void) => {
    const isConfirmed =
      purchases.length === 0 ||
      (await confirm({
        title,
        message: `Reemplazará lo que tienes ahora (${formatPurchaseCount(purchases.length)}). No se puede deshacer.`,
        confirmLabel: 'Reemplazar',
      }));

    if (isConfirmed) replace();
  };

  return (
    <ScrollScreen gap={20} bottom={TabBarSpace}>
      <ScreenTitle>Ajustes</ScreenTitle>
      <Section title="Preferencias">
        <Setting
          icon="money"
          label="Moneda"
          detail={formatMoney({ amountCents: sampleAmountCents, currency })}>
          <SegmentedControl
            variant="card"
            options={currencyOptions}
            value={currency}
            onChange={(value) =>
              updateSettings({ currency: value, locale: getCurrencyLocale(value) })
            }
          />
        </Setting>
        <Setting icon="theme" label="Tema" isLast>
          <SegmentedControl
            variant="card"
            options={themeOptions}
            value={scheme}
            onChange={(theme) => updateSettings({ theme })}
          />
        </Setting>
      </Section>
      <Section title="Nuevas compras">
        <Setting icon="active" label="Garantía por defecto">
          <SegmentedControl
            variant="card"
            options={monthOptions}
            value={defaultWarrantyMonths}
            onChange={(months) => updateSettings({ defaultWarrantyMonths: months })}
          />
        </Setting>
        {reminderOffsetOptions.map((offsetDays, index) => (
          <SwitchRow
            key={offsetDays}
            icon="reminder"
            label={`Avisar ${offsetDays} días antes`}
            detail="Antes de que venza la garantía"
            isLast={index === reminderOffsetOptions.length - 1}
            value={reminderOffsetsDays.includes(offsetDays)}
            onPress={() => toggleOffset(offsetDays)}
          />
        ))}
      </Section>
      <Section title="Tus datos">
        <ActionRow
          icon="backup"
          label="Crear respaldo"
          detail={formatPurchaseCount(purchases.length)}
          disabled={isBusy}
          onPress={() => createBackup.mutate()}
        />
        <ActionRow
          icon="restore"
          label="Restaurar respaldo…"
          disabled={isBusy}
          onPress={() => replacePurchases('Restaurar respaldo', () => restoreBackup.mutate())}
        />
        <ActionRow
          icon="samples"
          label="Restaurar datos de ejemplo"
          color="danger"
          isLast
          disabled={isBusy}
          onPress={() => replacePurchases('Restaurar datos de ejemplo', () => loadSamples.mutate())}
        />
      </Section>
    </ScrollScreen>
  );
}

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  const styles = useStyles();

  return (
    <View style={styles.section}>
      <Overline>{title}</Overline>
      <Card>{children}</Card>
    </View>
  );
}

interface SettingProps {
  icon: IconName;
  label: string;
  detail?: string;
  isLast?: boolean;
}

function Setting({ icon, label, detail, isLast, children }: PropsWithChildren<SettingProps>) {
  const styles = useStyles();

  return (
    <View style={[styles.setting, !isLast && styles.divider]}>
      <View style={styles.labels}>
        <IconText icon={icon} font="sansMedium">
          {label}
        </IconText>
        {detail && (
          <Text font="mono" size={12} color="textMuted">
            {detail}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
}

interface ActionRowProps {
  icon: IconName;
  label: string;
  detail?: string;
  color?: ThemeColor;
  isLast?: boolean;
  disabled: boolean;
  onPress: () => void;
}

function ActionRow({ icon, label, detail, color, isLast, disabled, onPress }: ActionRowProps) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.labels,
        styles.action,
        !isLast && styles.divider,
        pressed && styles.pressed,
      ]}>
      <IconText icon={icon} color={color}>
        {label}
      </IconText>
      {detail && (
        <Text font="mono" size={12} color="textMuted">
          {detail}
        </Text>
      )}
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  section: { gap: 10 },
  setting: { gap: 9, padding: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  action: { paddingVertical: 15, paddingHorizontal: 14 },
  pressed: { backgroundColor: colors.background },
}));
