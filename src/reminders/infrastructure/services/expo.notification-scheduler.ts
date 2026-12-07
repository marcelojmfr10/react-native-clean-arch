import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

import type { Product } from '@/products/domain/entities/product.entity';
import type { Reminder } from '@/reminders/domain/entities/reminder.entity';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';
import { ConflictError } from '@/shared/domain/errors/domain.errors';

const channelId = 'warranty-reminders';
const fireHour = 9;

export class ExpoNotificationScheduler implements NotificationScheduler {
  constructor() {
    // Sin esto, un aviso que llega con la app abierta no se muestra.
    setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  }

  async schedule(reminder: Reminder, product: Product): Promise<string> {
    // Android solo muestra la solicitud de permiso si ya existe un canal.
    if (Platform.OS === 'android')
      await setNotificationChannelAsync(channelId, {
        name: 'Vencimiento de garantías',
        importance: AndroidImportance.DEFAULT,
      });

    if (!(await requestPermissionsAsync()).granted)
      throw new ConflictError('Activa las notificaciones de la app en los ajustes del teléfono');

    return scheduleNotificationAsync({
      content: {
        title: 'Garantía por vencer',
        body: `La garantía de ${product.name} vence en ${reminder.offsetDays} días.`,
      },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: toFireDate(reminder), channelId },
    });
  }

  async cancel(notificationId: string): Promise<void> {
    await cancelScheduledNotificationAsync(notificationId);
  }
}

function toFireDate({ fireAt }: Reminder): Date {
  const [year, month, day] = fireAt.split('-').map(Number);
  const date = new Date(year, month - 1, day, fireHour);

  // Si el aviso es para hoy y ya pasó la hora, se muestra en un minuto.
  return new Date(Math.max(date.getTime(), Date.now() + 60_000));
}
