import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/shared/presentation/components/icon.component';
import { Text } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

interface SwitchRowProps {
  icon: IconName;
  label: string;
  detail: string;
  isMonoDetail?: boolean;
  isLast?: boolean;
  value: boolean;
  onPress: () => void;
}

// Fila de una tarjeta con un interruptor; responde al tocarla en cualquier parte.
export function SwitchRow({
  icon,
  label,
  detail,
  isMonoDetail,
  isLast,
  value,
  onPress,
}: SwitchRowProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.set(withTiming(value ? 1 : 0, { duration: 200 }));
  }, [progress, value]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0, 1], [colors.switchOff, colors.accent]),
  }));
  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * 18 }],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={`${label}. ${detail}`}
      aria-checked={value}
      onPress={onPress}
      style={[styles.row, !isLast && styles.divider]}>
      <Icon name={icon} color={colors.text} />
      <View style={styles.texts}>
        <Text font="sansMedium">{label}</Text>
        <Text
          font={isMonoDetail ? 'mono' : 'sans'}
          size={isMonoDetail ? 12 : 12.5}
          color="textMuted">
          {detail}
        </Text>
      </View>
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </Animated.View>
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  texts: { flex: 1, gap: 2 },
  track: { width: 46, height: 28, padding: 3, borderRadius: 999 },
  knob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.switchKnob,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
  },
}));
