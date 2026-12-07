import { View } from 'react-native';
import Animated, { FadeInUp, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconText } from '@/shared/presentation/components/icon-text.component';
import { MaxContentWidth, ScreenPadding } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useToast } from '@/shared/presentation/state/toast.state';

export function Toast() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const message = useToast((state) => state.message);

  if (!message) return null;

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      pointerEvents="none"
      entering={FadeInUp.duration(250)}
      exiting={FadeOut.duration(150)}
      style={[styles.position, { top: Math.max(insets.top, 12) }]}>
      <View style={styles.toast}>
        <IconText icon="info" size={14} color="onInk">
          {message}
        </IconText>
      </View>
    </Animated.View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  position: {
    position: 'absolute',
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: ScreenPadding,
  },
  toast: {
    paddingVertical: 13,
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: colors.ink,
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
  },
}));
