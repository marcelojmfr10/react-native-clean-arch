import { Pressable } from 'react-native';

import { IconText } from '@/shared/presentation/components/icon-text.component';
import { Text } from '@/shared/presentation/components/text.component';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';

interface ReceiptSourceButtonsProps {
  onCamera: () => void;
  onGallery: () => void;
}

export function ReceiptSourceButtons({ onCamera, onGallery }: ReceiptSourceButtonsProps) {
  const styles = useStyles();

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={onCamera}
        style={({ pressed }) => [styles.button, styles.camera, pressed && styles.pressed]}>
        <IconText icon="camera" font="displaySemiBold" size={19} color="onInk">
          Cámara
        </IconText>
        <Text size={13} color="onInkSecondary">
          Fotografía el recibo ahora
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onGallery}
        style={({ pressed }) => [styles.button, styles.gallery, pressed && styles.pressed]}>
        <IconText icon="gallery" font="displaySemiBold" size={19}>
          Galería
        </IconText>
        <Text size={13} color="textMuted">
          Elige una foto guardada
        </Text>
      </Pressable>
    </>
  );
}

const useStyles = createThemedStyles((colors) => ({
  button: { gap: 4, paddingVertical: 22, paddingHorizontal: 18, borderRadius: 20 },
  camera: { backgroundColor: colors.ink },
  gallery: { borderWidth: 1, borderColor: colors.softBorder, backgroundColor: colors.card },
  pressed: { opacity: 0.6 },
}));
