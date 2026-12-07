import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/shared/presentation/components/icon.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { MaxContentWidth } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

// Por nombre de ruta en src/app/(tabs).
const tabs: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Resumen', icon: 'summary' },
  purchases: { label: 'Compras', icon: 'purchases' },
  settings: { label: 'Ajustes', icon: 'settings' },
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
          const { label, icon } = tabs[route.name];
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
              accessibilityLabel={label}
              aria-selected={isSelected}
              onPress={open}
              style={[styles.tab, isSelected && styles.selectedTab]}>
              <Icon
                name={icon}
                size={24}
                color={isSelected ? colors.onInk : colors.textSecondary}
              />
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nueva compra"
        onPress={() => router.push('/new-purchase')}
        style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
        <Icon name="add" size={24} color={colors.onInk} />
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
}));
