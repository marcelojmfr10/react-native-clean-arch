import { View } from 'react-native';

import { Text } from '@/shared/presentation/components/text.component';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';

export function EmptyMessage({ children }: { children: string }) {
  const styles = useStyles();

  return (
    <View style={styles.box}>
      <Text size={14} color="textMuted" style={styles.text}>
        {children}
      </Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  box: {
    paddingVertical: 36,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.handle,
    borderRadius: 16,
  },
  text: { textAlign: 'center' },
}));
