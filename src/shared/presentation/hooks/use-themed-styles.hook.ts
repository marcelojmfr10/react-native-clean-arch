import { StyleSheet } from 'react-native';

import { Colors, type ThemeColors } from '@/shared/presentation/constants/theme.constants';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

type Styles = Parameters<typeof StyleSheet.create>[0];

// Crea los estilos de cada tema una sola vez y devuelve un hook con los del tema actual.
export function createThemedStyles<T extends Styles>(
  createStyles: (colors: ThemeColors) => T & Styles,
) {
  const styles = {
    light: StyleSheet.create<T>(createStyles(Colors.light)),
    dark: StyleSheet.create<T>(createStyles(Colors.dark)),
  };

  return function useStyles() {
    return styles[useTheme().scheme];
  };
}
