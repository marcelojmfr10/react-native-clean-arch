import { Pressable, ScrollView, View } from 'react-native';

import { IconText } from '@/shared/presentation/components/icon-text.component';
import { Text } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { ScreenPadding } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';

export interface Option<T> {
  value: T;
  label: string;
  // Lo muestran SegmentedControl y ChipPicker.
  icon?: IconName;
}

interface OptionPickerProps<T> {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

// Opciones en una sola barra; la elegida resalta como una tarjeta.
export function SegmentedControl<T>({
  options,
  value,
  onChange,
  variant = 'screen',
  fontSize = 13,
}: OptionPickerProps<T> & { variant?: 'screen' | 'card'; fontSize?: number }) {
  const styles = useStyles();
  const isOnCard = variant === 'card';

  return (
    <View accessibilityRole="radiogroup" style={[styles.bar, isOnCard && styles.barOnCard]}>
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <Pressable
            key={option.label}
            accessibilityRole="radio"
            aria-checked={isSelected}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              isOnCard && styles.segmentOnCard,
              isSelected && styles.selectedSegment,
            ]}>
            <IconText
              icon={option.icon}
              iconSize={16}
              gap={6}
              numberOfLines={1}
              font={isOnCard ? 'sans' : 'sansMedium'}
              size={fontSize}
              color={isSelected ? 'text' : 'textSecondary'}>
              {option.label}
            </IconText>
          </Pressable>
        );
      })}
    </View>
  );
}

// Opciones en píldoras. Con scroll, la fila llega hasta los bordes de la pantalla.
export function ChipPicker<T>({
  options,
  value,
  onChange,
  scroll = false,
}: OptionPickerProps<T> & { scroll?: boolean }) {
  const styles = useStyles();
  const chips = options.map((option) => {
    const isSelected = option.value === value;

    return (
      <Pressable
        key={String(option.value)}
        accessibilityRole="radio"
        aria-checked={isSelected}
        onPress={() => onChange(option.value)}
        style={[styles.chip, !scroll && styles.tallChip, isSelected && styles.selectedOption]}>
        <IconText
          icon={option.icon}
          iconSize={16}
          gap={6}
          size={13}
          color={isSelected ? 'onInk' : 'textSecondary'}>
          {option.label}
        </IconText>
      </Pressable>
    );
  });

  return scroll ? (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.chipScroll}
      contentContainerStyle={styles.chipScrollContent}>
      {chips}
    </ScrollView>
  ) : (
    <View accessibilityRole="radiogroup" style={styles.chipWrap}>
      {chips}
    </View>
  );
}

// Botones del mismo ancho con una cantidad de meses.
export function MonthsPicker({
  options,
  value,
  onChange,
  size = 'small',
}: OptionPickerProps<number> & { size?: 'small' | 'large' }) {
  const styles = useStyles();

  return (
    <View accessibilityRole="radiogroup" style={styles.monthsRow}>
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            aria-checked={isSelected}
            onPress={() => onChange(option.value)}
            style={[
              styles.months,
              size === 'large' && styles.largeMonths,
              isSelected && styles.selectedOption,
            ]}>
            <Text
              font="monoMedium"
              size={size === 'large' ? 14 : 13}
              color={isSelected ? 'onInk' : 'textSecondary'}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  bar: {
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    borderRadius: 12,
    backgroundColor: colors.segment,
  },
  barOnCard: { borderRadius: 10, backgroundColor: colors.segmentOnCard },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
  },
  segmentOnCard: { borderRadius: 8 },
  selectedSegment: {
    backgroundColor: colors.card,
    boxShadow: '0 1px 3px rgba(27, 26, 23, 0.15)',
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 999,
    backgroundColor: colors.card,
  },
  tallChip: { paddingVertical: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chipScroll: { flexGrow: 0, marginHorizontal: -ScreenPadding },
  chipScrollContent: { gap: 6, paddingHorizontal: ScreenPadding, paddingBottom: 2 },
  monthsRow: { flexDirection: 'row', gap: 6 },
  months: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 10,
    backgroundColor: colors.card,
  },
  largeMonths: { paddingVertical: 10 },
  selectedOption: { backgroundColor: colors.ink, borderColor: colors.ink },
}));
