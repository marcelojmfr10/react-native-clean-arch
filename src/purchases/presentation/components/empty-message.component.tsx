import { View } from 'react-native';

import { Icon } from '@/shared/presentation/components/icon.component';
import { Text } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';

export function EmptyMessage({ icon, children }: { icon: IconName; children: string }) {
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <View style={styles.box}>
      <Icon name={icon} size={32} color={colors.textMuted} />
      <Text size={14} color="textMuted" style={styles.text}>
        {children}
      </Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  box: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 36,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.handle,
    borderRadius: 16,
  },
  text: { textAlign: 'center' },
}));
