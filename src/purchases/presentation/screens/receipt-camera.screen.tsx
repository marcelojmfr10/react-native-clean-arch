import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { photoQuality, useAttachReceipt } from '@/purchases/presentation/hooks/use-receipt.hook';
import { useStartDraft } from '@/purchases/presentation/hooks/use-start-draft.hook';
import { Icon } from '@/shared/presentation/components/icon.component';
import { Screen } from '@/shared/presentation/components/screen.component';
import { Text } from '@/shared/presentation/components/text.component';
import { useToast } from '@/shared/presentation/state/toast.state';
import { goBack } from '@/shared/presentation/utils/navigation';

// Con productId, la foto se adjunta a esa compra; sin él, empieza una compra nueva.
export function ReceiptCameraScreen() {
  const insets = useSafeAreaInsets();
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const { mutate: attachReceipt } = useAttachReceipt();
  const startDraft = useStartDraft();
  const showToast = useToast((state) => state.show);
  const canCapture = isCameraReady && !isCapturing;

  const savePhoto = (photoUri: string) => {
    if (productId) {
      attachReceipt({ productId, photoUri });
      goBack();
    } else {
      startDraft(photoUri);
      router.replace('/new-purchase/form');
    }
  };

  const capture = async () => {
    setIsCapturing(true);

    const photo = await camera.current
      ?.takePictureAsync({ quality: photoQuality })
      .catch(() => undefined);

    if (photo) {
      savePhoto(photo.uri);
    } else {
      setIsCapturing(false);
      showToast('No se pudo tomar la foto. Inténtalo de nuevo.');
    }
  };

  // Si el usuario ya lo negó, el sistema no vuelve a preguntar: solo puede activarlo en los ajustes.
  const allowCamera = () => {
    if (permission?.canAskAgain || Platform.OS === 'web') requestPermission();
    else Linking.openSettings();
  };

  return (
    <Screen style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
        <Pressable
          accessibilityRole="button"
          onPress={goBack}
          style={({ pressed }) => [styles.pill, pressed && styles.dimmed]}>
          <Icon name="close" color={white} />
          <Text size={14} style={styles.white}>
            Cancelar
          </Text>
        </Pressable>
        <Text font="monoMedium" size={12} style={styles.hint}>
          Encuadra el recibo
        </Text>
      </View>
      <View style={styles.preview}>
        {permission?.granted && (
          <CameraView
            ref={camera}
            facing="back"
            onCameraReady={() => setIsCameraReady(true)}
            onMountError={() => showToast('No se pudo abrir la cámara')}
            style={StyleSheet.absoluteFill}
          />
        )}
        <View style={styles.frame} />
        {permission && !permission.granted && (
          <View style={styles.permission}>
            <Text style={[styles.white, styles.centered]}>
              Necesitamos permiso para usar la cámara y fotografiar tu recibo.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={allowCamera}
              style={({ pressed }) => [styles.pill, pressed && styles.dimmed]}>
              <Icon name="camera" color={white} />
              <Text size={14} style={styles.white}>
                Permitir cámara
              </Text>
            </Pressable>
          </View>
        )}
      </View>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom + 14, 30) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tomar foto"
          disabled={!canCapture}
          onPress={capture}
          style={({ pressed }) => [styles.shutter, (pressed || !canCapture) && styles.dimmed]}>
          <View style={styles.shutterCenter} />
        </Pressable>
      </View>
    </Screen>
  );
}

// La cámara es oscura en los dos temas.
const white = '#FFFFFF';

const styles = StyleSheet.create({
  screen: { backgroundColor: '#111111' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  white: { color: white },
  centered: { textAlign: 'center' },
  hint: { color: '#BBBBBB' },
  dimmed: { opacity: 0.6 },
  preview: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: 10,
    marginHorizontal: 28,
    borderRadius: 18,
    backgroundColor: '#2A2824',
    overflow: 'hidden',
  },
  frame: {
    position: 'absolute',
    top: 22,
    right: 22,
    bottom: 22,
    left: 22,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 14,
    pointerEvents: 'none',
  },
  permission: { alignItems: 'center', gap: 16, paddingHorizontal: 44 },
  footer: { alignItems: 'center', paddingTop: 22 },
  shutter: {
    width: 76,
    height: 76,
    padding: 4,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    borderRadius: 38,
  },
  shutterCenter: { flex: 1, borderRadius: 30, backgroundColor: '#FFFFFF' },
});
