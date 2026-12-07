import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ReceiptSourceButtons } from '@/purchases/presentation/components/receipt-source-buttons.component';
import {
  pickPhoto,
  useAttachReceipt,
  useReceipt,
} from '@/purchases/presentation/hooks/use-receipt.hook';
import { BottomSheet } from '@/shared/presentation/components/bottom-sheet.component';
import { DashedButton } from '@/shared/presentation/components/button.component';
import { Card } from '@/shared/presentation/components/card.component';
import { Overline, Text } from '@/shared/presentation/components/text.component';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';

export function ReceiptSection({ productId }: { productId: string }) {
  const styles = useStyles();
  const receipt = useReceipt(productId);
  const { mutate: attachReceipt } = useAttachReceipt();
  const [isChoosing, setIsChoosing] = useState(false);

  const openCamera = () => {
    setIsChoosing(false);
    router.push({ pathname: '/receipt-camera', params: { productId } });
  };
  // El menú se cierra al terminar: iOS no abre el selector mientras otra ventana se está cerrando.
  const openGallery = async () => {
    const photoUri = await pickPhoto();

    setIsChoosing(false);
    if (photoUri) attachReceipt({ productId, photoUri });
  };

  return (
    <View style={styles.section}>
      <Overline>Recibo</Overline>
      {receipt && (
        <Card style={styles.card}>
          <View style={styles.paper}>
            <Image
              accessibilityLabel="Foto del recibo"
              source={receipt.uri}
              contentFit="cover"
              style={styles.photo}
            />
          </View>
          <View style={styles.texts}>
            <Text font="sansMedium" size={14}>
              {receipt.fileName}
            </Text>
            <Text size={12.5} color="textMuted">
              Guardado en el dispositivo
            </Text>
          </View>
        </Card>
      )}
      {receipt === null && (
        <DashedButton
          label="Sin recibo · Adjuntar foto"
          icon="camera"
          font="sans"
          color="textSecondary"
          onPress={() => setIsChoosing(true)}
          style={styles.attach}
        />
      )}
      {isChoosing && (
        <BottomSheet title="Adjuntar recibo" onClose={() => setIsChoosing(false)}>
          <ReceiptSourceButtons onCamera={openCamera} onGallery={openGallery} />
        </BottomSheet>
      )}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => ({
  section: { gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  paper: {
    width: 74,
    height: 96,
    padding: 4,
    backgroundColor: colors.paper,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
    transform: [{ rotate: '-3deg' }],
  },
  photo: { flex: 1 },
  texts: { flex: 1, gap: 3 },
  attach: { height: 60, borderRadius: 18 },
}));
