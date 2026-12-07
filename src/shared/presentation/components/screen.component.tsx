import { ScrollView, View, type ScrollViewProps, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, ScreenPadding } from '@/shared/presentation/constants/theme.constants';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

// Fondo de pantalla, con el contenido centrado cuando sobra ancho.
export function Screen({ style, children, ...props }: ViewProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[{ flex: 1, alignItems: 'center', backgroundColor: colors.background }, style]}
      {...props}>
      <View style={{ flex: 1, width: '100%', maxWidth: MaxContentWidth }}>{children}</View>
    </View>
  );
}

// Márgenes del contenido, sin quedar bajo la barra de estado ni la de navegación.
export function useScreenContentStyle({ bottom = 40 }: { bottom?: number } = {}) {
  const insets = useSafeAreaInsets();

  return {
    paddingTop: Math.max(insets.top, 12) + 8,
    paddingHorizontal: ScreenPadding,
    paddingBottom: insets.bottom + bottom,
  };
}

// bottom: espacio libre al final, por ejemplo para la barra de pestañas.
export function ScrollScreen({
  gap,
  bottom,
  ...props
}: Omit<ScrollViewProps, 'contentContainerStyle'> & { gap: number; bottom?: number }) {
  const contentStyle = useScreenContentStyle({ bottom });

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[contentStyle, { gap }]}
        {...props}
      />
    </Screen>
  );
}
