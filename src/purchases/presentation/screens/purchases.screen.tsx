import { FlatList, TextInput, View } from 'react-native';

import {
  filterPurchases,
  sortByDueDate,
} from '@/purchases/domain/value-objects/purchase-filters.value-object';
import { EmptyMessage } from '@/purchases/presentation/components/empty-message.component';
import { PurchaseRow } from '@/purchases/presentation/components/purchase-row.component';
import {
  formatPurchaseCount,
  getCategoryIcon,
  statusAppearance,
} from '@/purchases/presentation/formatters/purchase.formatter';
import { useCategories } from '@/purchases/presentation/hooks/use-categories.hook';
import { usePurchases } from '@/purchases/presentation/hooks/use-purchases.hook';
import { usePurchaseFilters } from '@/purchases/presentation/state/purchase-filters.state';
import { useSettings } from '@/settings/presentation/hooks/use-settings.hook';
import { TextButton } from '@/shared/presentation/components/button.component';
import { Icon } from '@/shared/presentation/components/icon.component';
import {
  ChipPicker,
  SegmentedControl,
  type Option,
} from '@/shared/presentation/components/option-picker.component';
import { Screen, useScreenContentStyle } from '@/shared/presentation/components/screen.component';
import { Overline, ScreenTitle, Text } from '@/shared/presentation/components/text.component';
import { Fonts, TabBarSpace } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useToday } from '@/shared/presentation/hooks/use-today.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';
import type { WarrantyStatus } from '@/warranties/domain/entities/warranty.entity';

const anyOption = { value: undefined, label: 'Todas' };

const statusOptions: Option<WarrantyStatus | undefined>[] = [
  anyOption,
  ...(['active', 'expiring', 'expired'] as const).map((value) => ({
    value,
    label: statusAppearance[value].label,
  })),
];

const toOption = ({ id, name }: { id: string; name: string }) => ({ value: id, label: name });

export function PurchasesScreen() {
  const contentStyle = useScreenContentStyle({ bottom: TabBarSpace });
  const styles = useStyles();
  const { colors } = useTheme();
  const today = useToday();
  const { expiringThresholdDays: thresholdDays } = useSettings();
  const { purchases, isPending } = usePurchases();
  const categories = useCategories();
  const { filters, update, clear } = usePurchaseFilters();

  // Solo las tiendas que tienen compras.
  const stores = [
    ...new Map(
      purchases.flatMap(({ store }) => (store ? [[store.id, store] as const] : [])),
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));
  const results = sortByDueDate(filterPurchases(purchases, filters, today, thresholdDays), today);
  const hasFilters = Object.values(filters).some(Boolean);

  const header = (
    <View style={styles.header}>
      <ScreenTitle>Compras</ScreenTitle>
      <View style={styles.search}>
        <Icon name="search" color={colors.textMuted} />
        <TextInput
          accessibilityLabel="Buscar producto o tienda"
          placeholder="Buscar producto o tienda"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          value={filters.text}
          onChangeText={(text) => update({ text })}
          style={styles.searchInput}
        />
      </View>
      <SegmentedControl
        options={statusOptions}
        value={filters.status}
        onChange={(status) => update({ status })}
      />
      <View style={styles.chips}>
        <Overline>Categoría</Overline>
        <ChipPicker
          scroll
          options={[
            anyOption,
            ...categories.map((category) => ({
              ...toOption(category),
              icon: getCategoryIcon(category),
            })),
          ]}
          value={filters.categoryId}
          onChange={(categoryId) => update({ categoryId })}
        />
        <Overline style={styles.storeLabel}>Tienda</Overline>
        <ChipPicker
          scroll
          options={[anyOption, ...stores.map(toOption)]}
          value={filters.storeId}
          onChange={(storeId) => update({ storeId })}
        />
      </View>
      <View style={styles.results}>
        <Text size={13} color="textMuted">
          {formatPurchaseCount(results.length)}
        </Text>
        {hasFilters && (
          <TextButton label="Limpiar filtros" icon="clearFilters" size={13} onPress={clear} />
        )}
      </View>
    </View>
  );

  return (
    <Screen>
      <FlatList
        data={results}
        keyExtractor={({ product }) => product.id}
        renderItem={({ item }) => (
          <PurchaseRow variant="card" purchase={item} today={today} thresholdDays={thresholdDays} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isPending ? undefined : (
            <EmptyMessage icon={purchases.length === 0 ? 'empty' : 'notFound'}>
              {purchases.length === 0
                ? 'Aún no tienes compras. Toca + para registrar la primera.'
                : 'Ninguna compra coincide con estos filtros.'}
            </EmptyMessage>
          )
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[contentStyle, styles.list]}
      />
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) => ({
  list: { gap: 8 },
  // Con la separación de la lista suma los 14 que hay entre las demás partes.
  header: { gap: 14, marginBottom: 6 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.softBorder,
    borderRadius: 14,
    backgroundColor: colors.card,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    padding: 0,
    color: colors.text,
    fontFamily: Fonts.sans,
    fontSize: 15,
    outlineWidth: 0,
  },
  chips: { gap: 8 },
  storeLabel: { marginTop: 4 },
  // La altura del icono se reserva para que la lista no se mueva al filtrar.
  results: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 20,
  },
}));
