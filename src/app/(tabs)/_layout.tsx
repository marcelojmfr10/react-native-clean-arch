import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/shared/presentation/components/tab-bar.component';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="index" options={{ title: 'Resumen' }} />
      <Tabs.Screen name="purchases" options={{ title: 'Compras' }} />
      <Tabs.Screen name="settings" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
