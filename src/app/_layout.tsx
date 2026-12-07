import {
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
} from '@expo-google-fonts/bricolage-grotesque';
import { Geist_400Regular, Geist_500Medium } from '@expo-google-fonts/geist';
import { GeistMono_400Regular, GeistMono_500Medium } from '@expo-google-fonts/geist-mono';
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import materialSymbols from 'expo-symbols/androidWeights/regular';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

import { createDependencies, type Dependencies } from '@/app.composition';
import { useSettings } from '@/settings/presentation/hooks/use-settings.hook';
import { Toast } from '@/shared/presentation/components/toast.component';
import { Colors } from '@/shared/presentation/constants/theme.constants';
import { DependenciesProvider } from '@/shared/presentation/providers/dependencies.provider';
import { ThemeProvider } from '@/shared/presentation/providers/theme.provider';

export { ErrorBoundary } from 'expo-router';

// Un enlace directo a una compra también tiene las pestañas detrás.
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

// Los datos están en el dispositivo: no dependen de la red y solo cambian cuando la app los cambia.
const queryClient: QueryClient = new QueryClient({
  defaultOptions: {
    queries: { networkMode: 'always', staleTime: Infinity, retry: false },
    mutations: { networkMode: 'always' },
  },
  // Un cambio puede afectar a compras, avisos y recibos a la vez, así que se vuelve a leer todo. Al
  // devolver la promesa, cada mutación termina cuando las pantallas ya tienen los datos nuevos.
  mutationCache: new MutationCache({ onSuccess: () => queryClient.invalidateQueries() }),
});

let pendingDependencies: Promise<Dependencies> | undefined;

async function loadDependencies(): Promise<Dependencies> {
  const dependencies = await (pendingDependencies ??= createDependencies());

  // Se leen antes de mostrar la app para que no cambie de tema al abrirse.
  queryClient.setQueryData(['settings'], await dependencies.findSettingsUseCase.execute());

  return dependencies;
}

export default function RootLayout() {
  const [dependencies, setDependencies] = useState<Dependencies>();
  const [loadError, setLoadError] = useState<Error>();
  const [fontsLoaded, fontsError] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    Geist_400Regular,
    Geist_500Medium,
    GeistMono_400Regular,
    GeistMono_500Medium,
    // Los iconos de Android y web son una tipografía.
    [materialSymbols.name]: materialSymbols.font,
  });
  // Sin las tipografías la app se puede usar igual, con las del sistema y sin iconos.
  const isReady = dependencies !== undefined && (fontsLoaded || fontsError !== null);

  useEffect(() => {
    loadDependencies().then(setDependencies, setLoadError);
  }, []);

  useEffect(() => {
    if (isReady || loadError) SplashScreen.hide();
  }, [isReady, loadError]);

  if (loadError) throw loadError;

  if (!isReady) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <DependenciesProvider dependencies={dependencies}>
        <ThemedApp />
      </DependenciesProvider>
    </QueryClientProvider>
  );
}

function ThemedApp() {
  const { theme } = useSettings();
  const systemScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const scheme = theme === 'system' ? systemScheme : theme;

  return (
    <ThemeProvider scheme={scheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors[scheme].background },
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="purchases/[id]" />
        <Stack.Screen name="new-purchase/index" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="new-purchase/form" />
        <Stack.Screen name="receipt-camera" options={{ animation: 'fade' }} />
      </Stack>
      <Toast />
    </ThemeProvider>
  );
}
