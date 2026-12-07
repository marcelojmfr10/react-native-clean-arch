import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { ReceiptSourceButtons } from '@/purchases/presentation/components/receipt-source-buttons.component';
import { pickPhoto } from '@/purchases/presentation/hooks/use-receipt.hook';
import { useStartDraft } from '@/purchases/presentation/hooks/use-start-draft.hook';
import { TextButton } from '@/shared/presentation/components/button.component';
import { Icon } from '@/shared/presentation/components/icon.component';
import { ScrollScreen } from '@/shared/presentation/components/screen.component';
import { Text } from '@/shared/presentation/components/text.component';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';
import { closeAll } from '@/shared/presentation/utils/navigation';

// Primer paso para registrar una compra: de dónde sale la foto del recibo.
export function NewPurchaseScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const startDraft = useStartDraft();

  const openForm = (photoUri?: string) => {
    startDraft(photoUri);
    router.push('/new-purchase/form');
  };
  const openGallery = async () => {
    const photoUri = await pickPhoto();

    if (photoUri) openForm(photoUri);
  };

  return (
    <ScrollScreen gap={18}>
      <View style={styles.header}>
        <Text accessibilityRole="header" font="display" size={28} style={styles.title}>
          Nueva compra
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          hitSlop={6}
          onPress={closeAll}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
          <Icon name="close" color={colors.text} />
        </Pressable>
      </View>
      <Text color="textSecondary">
        Toma una foto del recibo y la guardamos junto a los datos de tu compra.
      </Text>
      <ReceiptSourceButtons
        onCamera={() => router.push('/receipt-camera')}
        onGallery={openGallery}
      />
      <TextButton
        label="Ingresar a mano, sin recibo"
        icon="edit"
        size={15}
        onPress={() => openForm()}
        style={styles.manual}
      />
    </ScrollScreen>
  );
}

const useStyles = createThemedStyles((colors) => ({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { letterSpacing: -0.56 },
  close: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.segment,
  },
  pressed: { opacity: 0.6 },
  manual: { alignItems: 'center', padding: 12 },
}));
