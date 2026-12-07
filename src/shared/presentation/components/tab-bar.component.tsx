import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  PurchasesIcon,
  SettingsIcon,
  SummaryIcon,
} from '@/shared/presentation/components/icons.component';
import { Text } from '@/shared/presentation/components/text.component';
import { MaxContentWidth } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

// Por nombre de ruta en src/app/(tabs).
const tabs: Record<string, { label: string; Icon: typeof SummaryIcon }> = {
  index: { label: 'Resumen', Icon: SummaryIcon },
  purchases: { label: 'Compras', Icon: PurchasesIcon },
  settings: { label: 'Ajustes', Icon: SettingsIcon },
};

// Barra flotante con las pestañas y el botón para registrar una compra.
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.position, { bottom: Math.max(insets.bottom - 4, 16), pointerEvents: 'box-none' }]}>
      <View accessibilityRole="tablist" style={styles.bar}>
        {state.routes.map((route, index) => {
          const { label, Icon } = tabs[route.name];
          const isSelected = state.index === index;

          const open = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isSelected && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              aria-selected={isSelected}
              onPress={open}
              style={[styles.tab, isSelected && styles.selectedTab]}>
              <Icon color={isSelected ? colors.onInk : colors.textSecondary} />
              <Text font="sansMedium" size={11} color={isSelected ? 'onInk' : 'textSecondary'}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nueva compra"
        onPress={() => router.push('/new-purchase')}
        style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
        <View style={styles.plus} />
        <View style={[styles.plus, styles.plusVertical]} />
      </Pressable>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  position: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  bar: {
    flex: 1,
    flexDirection: 'row',
    padding: 5,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 999,
    backgroundColor: colors.tabBar,
    boxShadow: '0 8px 24px rgba(27, 26, 23, 0.12)',
  },
  tab: {
    flex: 1,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 999,
  },
  selectedTab: { backgroundColor: colors.ink },
  add: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    backgroundColor: colors.ink,
    boxShadow: '0 8px 24px rgba(27, 26, 23, 0.3)',
  },
  pressed: { opacity: 0.8 },
  plus: { position: 'absolute', width: 15, height: 2.5, backgroundColor: colors.onInk },
  plusVertical: { transform: [{ rotate: '90deg' }] },
}));
