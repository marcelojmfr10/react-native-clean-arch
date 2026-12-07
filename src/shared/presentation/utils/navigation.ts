import { router } from 'expo-router';

// Con un enlace directo no hay pantalla anterior: se va al inicio.
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

// Cierra todas las pantallas abiertas sobre las pestañas y conserva la pestaña elegida.
export function closeAll() {
  if (router.canDismiss()) router.dismissAll();
  else router.replace('/');
}
