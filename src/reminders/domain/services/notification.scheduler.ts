import type { Product } from '@/products/domain/entities/product.entity';
import type { Reminder } from '@/reminders/domain/entities/reminder.entity';

export interface NotificationScheduler {
  // Programa el aviso para el día fireAt y devuelve el id de la notificación.
  schedule(reminder: Reminder, product: Product): Promise<string>;
  // Ignora un id que no existe o que ya se mostró.
  cancel(notificationId: string): Promise<void>;
}
