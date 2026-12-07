const ink = (alpha: number) => `rgba(27, 26, 23, ${alpha})`;

const lightColors = {
  background: '#F4F1EA',
  card: '#FFFDF8',
  tabBar: 'rgba(255, 253, 248, 0.88)',

  text: '#1B1A17',
  textSecondary: '#4A473F',
  textMuted: '#6E6A60',

  // Superficies oscuras: tarjeta principal, botones y opción elegida.
  ink: '#1B1A17',
  onInk: '#F4F1EA',
  onInkSecondary: '#CFC9BB',
  onInkMuted: '#B9B3A5',

  accent: '#22694C',
  accentSoft: '#DCEBDF',
  warning: '#8A5208',
  warningSoft: '#F6E5C4',
  danger: '#9A3523',
  dangerSoft: '#F2DAD3',
  dangerBorder: '#B5432F',

  // Barras de cobertura y de estados.
  green: '#7FBF9B',
  amber: '#E7A93F',
  coral: '#D9735E',

  tile: '#ECE7DC',
  segment: '#E9E4D9',
  segmentOnCard: '#EFEBE2',
  switchOff: '#D6D0C3',
  switchKnob: '#FFFFFF',

  paper: '#FFFFFF',
  paperLine: '#EEEEEE',

  divider: ink(0.06),
  cardBorder: ink(0.08),
  softBorder: ink(0.1),
  inputBorder: ink(0.15),
  dashedBorder: ink(0.3),
  handle: ink(0.2),
  backdrop: ink(0.4),
} as const;

export type ThemeColor = keyof typeof lightColors;
export type ThemeColors = Record<ThemeColor, string>;
export type ColorScheme = 'light' | 'dark';

// El tema oscuro del prototipo es el claro con el filtro invert(.92) hue-rotate(180deg). Aquí se
// aplica el mismo cálculo a cada color; la transparencia no cambia.
function toDarkColor(color: string): string {
  const [red, green, blue, alpha = 1] = color.startsWith('#')
    ? [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16))
    : (color.match(/[\d.]+/g) ?? []).map(Number);
  const [r, g, b] = [red, green, blue].map((channel) => 0.92 * 255 - 0.84 * channel);
  const rotated = [
    -0.574 * r + 1.43 * g + 0.144 * b,
    0.426 * r + 0.43 * g + 0.144 * b,
    0.426 * r + 1.43 * g - 0.856 * b,
  ].map((channel) => Math.round(Math.min(255, Math.max(0, channel))));

  return `rgba(${rotated.join(', ')}, ${alpha})`;
}

export const Colors: Record<ColorScheme, ThemeColors> = {
  light: lightColors,
  dark: Object.fromEntries(
    Object.entries(lightColors).map(([name, color]) => [name, toDarkColor(color)]),
  ) as ThemeColors,
};

// En React Native cada peso es una familia distinta. Se cargan en src/app/_layout.tsx.
export const Fonts = {
  sans: 'Geist_400Regular',
  sansMedium: 'Geist_500Medium',
  mono: 'GeistMono_400Regular',
  monoMedium: 'GeistMono_500Medium',
  displaySemiBold: 'BricolageGrotesque_600SemiBold',
  display: 'BricolageGrotesque_700Bold',
} as const;

export type FontName = keyof typeof Fonts;

export const ScreenPadding = 20;
// Espacio que deja libre la barra de pestañas flotante.
export const TabBarSpace = 120;
// En pantallas anchas el contenido no crece más que un teléfono grande.
export const MaxContentWidth = 480;
