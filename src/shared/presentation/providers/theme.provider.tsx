import { createContext, use, type PropsWithChildren } from 'react';

import { Colors, type ColorScheme } from '@/shared/presentation/constants/theme.constants';

const ThemeContext = createContext<ColorScheme>('light');

export function ThemeProvider({ scheme, children }: PropsWithChildren<{ scheme: ColorScheme }>) {
  return <ThemeContext value={scheme}>{children}</ThemeContext>;
}

export function useTheme() {
  const scheme = use(ThemeContext);

  return { scheme, colors: Colors[scheme] };
}
