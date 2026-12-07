import type { Reminder, ReminderStatus } from '@/reminders/domain/entities/reminder.entity';

export interface ReminderRepository {
  findById(id: string): Promise<Reminder | undefined>;
  findByWarrantyId(warrantyId: string): Promise<Reminder[]>;
  findByStatus(status: ReminderStatus): Promise<Reminder[]>;
  // Crea el recordatorio o, si el id ya existe, lo reemplaza.
  save(reminder: Reminder): Promise<void>;
  delete(id: string): Promise<void>;
}
