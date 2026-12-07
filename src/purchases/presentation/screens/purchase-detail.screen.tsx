import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ClaimSheet } from '@/purchases/presentation/components/claim-sheet.component';
import { CoverageCard } from '@/purchases/presentation/components/coverage-card.component';
import { EmptyMessage } from '@/purchases/presentation/components/empty-message.component';
import { ExtendSheet } from '@/purchases/presentation/components/extend-sheet.component';
import { ReceiptSection } from '@/purchases/presentation/components/receipt-section.component';
import { RemindersSection } from '@/purchases/presentation/components/reminders-section.component';
import { formatPrice, getStoreName } from '@/purchases/presentation/formatters/purchase.formatter';
import { useDeletePurchase } from '@/purchases/presentation/hooks/use-purchase-mutations.hook';
import { usePurchases } from '@/purchases/presentation/hooks/use-purchases.hook';
import { useSettings } from '@/settings/presentation/hooks/use-settings.hook';
import { PrimaryButton, TextButton } from '@/shared/presentation/components/button.component';
import { Icon } from '@/shared/presentation/components/icon.component';
import { ScrollScreen } from '@/shared/presentation/components/screen.component';
import { Overline, Text } from '@/shared/presentation/components/text.component';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useToday } from '@/shared/presentation/hooks/use-today.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';
import { confirm } from '@/shared/presentation/utils/confirm';
import { goBack } from '@/shared/presentation/utils/navigation';

export function PurchaseDetailScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const today = useToday();
  const { expiringThresholdDays: thresholdDays } = useSettings();
  const { purchases, isPending } = usePurchases();
  const deletePurchase = useDeletePurchase();
  const [sheet, setSheet] = useState<'extend' | 'claim'>();

  const purchase = purchases.find(({ product }) => product.id === id);
  // Recién eliminada no cuenta: la pantalla se está cerrando.
  const isMissing = !purchase && !isPending && deletePurchase.isIdle;
  const closeSheet = () => setSheet(undefined);

  const askToDelete = async () => {
    const isConfirmed = await confirm({
      title: 'Eliminar compra',
      message: 'Se eliminarán también su recibo y sus avisos. No se puede deshacer.',
      confirmLabel: 'Eliminar',
    });

    if (isConfirmed) deletePurchase.mutate(id, { onSuccess: goBack });
  };

  return (
    <ScrollScreen gap={16}>
      <View style={styles.toolbar}>
        <Pressable
          accessibilityRole="button"
          onPress={goBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <Icon name="back" color={colors.text} />
          <Text size={14}>Volver</Text>
        </Pressable>
        {purchase && (
          <TextButton
            label="Eliminar"
            icon="delete"
            font="sans"
            color="danger"
            disabled={deletePurchase.isPending}
            onPress={askToDelete}
            style={styles.delete}
          />
        )}
      </View>
      {isMissing && <EmptyMessage icon="notFound">Esta compra ya no existe.</EmptyMessage>}
      {purchase && (
        <>
          <View style={styles.header}>
            <Overline size={12}>
              {purchase.category.name} · {getStoreName(purchase)}
            </Overline>
            <Text accessibilityRole="header" font="display" size={30} style={styles.title}>
              {purchase.product.name}
            </Text>
            <Text font="monoMedium" size={18} color="textSecondary">
              {formatPrice(purchase)} · {formatDate(purchase.product.purchaseDate)}
            </Text>
          </View>
          <CoverageCard
            purchase={purchase}
            today={today}
            thresholdDays={thresholdDays}
            onExtend={() => setSheet('extend')}
          />
          <ReceiptSection productId={purchase.product.id} />
          <RemindersSection purchase={purchase} today={today} />
          <PrimaryButton
            label="Exportar PDF para reclamo"
            icon="document"
            onPress={() => setSheet('claim')}
          />
          {sheet === 'extend' && <ExtendSheet purchase={purchase} onClose={closeSheet} />}
          {sheet === 'claim' && (
            <ClaimSheet
              purchase={purchase}
              today={today}
              thresholdDays={thresholdDays}
              onClose={closeSheet}
            />
          )}
        </>
      )}
    </ScrollScreen>
  );
}

const useStyles = createThemedStyles((colors) => ({
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingLeft: 10,
    paddingRight: 14,
    borderWidth: 1,
    borderColor: colors.softBorder,
    borderRadius: 999,
    backgroundColor: colors.card,
  },
  pressed: { opacity: 0.6 },
  delete: { paddingVertical: 8 },
  header: { gap: 6 },
  title: { lineHeight: 32.4, letterSpacing: -0.6 },
}));
