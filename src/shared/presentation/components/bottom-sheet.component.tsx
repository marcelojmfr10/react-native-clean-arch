import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/shared/presentation/components/text.component';
import { MaxContentWidth, ScreenPadding } from '@/shared/presentation/constants/theme.constants';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';

interface BottomSheetProps {
  title: string;
  onClose: () => void;
}

// Se abre al montarse: quien la usa la muestra o la quita según su estado.
export function BottomSheet({ title, onClose, children }: PropsWithChildren<BottomSheetProps>) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <Pressable accessibilityLabel="Cerrar" onPress={onClose} style={styles.backdrop} />
        <View style={styles.sheet}>
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.content,
              { paddingBottom: Math.max(insets.bottom + 6, 40) },
            ]}>
            <View style={styles.handle} />
            <Text accessibilityRole="header" font="display" size={24}>
              {title}
            </Text>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = createThemedStyles((colors) => ({
  container: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.backdrop,
  },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    maxHeight: '86%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  content: { gap: 16, paddingTop: 10, paddingHorizontal: ScreenPadding },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 5,
    backgroundColor: colors.handle,
  },
}));
