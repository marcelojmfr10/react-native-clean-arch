import { View, type ViewProps } from 'react-native';

import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';

export function Card({ style, ...props }: ViewProps) {
  const styles = useStyles();

  return <View style={[styles.card, style]} {...props} />;
}

const useStyles = createThemedStyles((colors) => ({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 18,
    overflow: 'hidden',
  },
}));
