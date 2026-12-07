import { Reminder, type ReminderStatus } from '@/reminders/domain/entities/reminder.entity';

// Fila de la tabla reminders. Es un type y no una interface para poder pasarla a upsertRow.
export type ReminderRow = {
  id: string;
  warranty_id: string;
  offset_days: number;
  fire_at: string;
  notification_id: string | null;
  status: ReminderStatus;
  created_at: string;
};

export function toReminder(row: ReminderRow): Reminder {
  return Reminder.create({
    id: row.id,
    warrantyId: row.warranty_id,
    offsetDays: row.offset_days,
    fireAt: row.fire_at,
    notificationId: row.notification_id ?? undefined,
    status: row.status,
    createdAt: row.created_at,
  });
}

export function toReminderRow(reminder: Reminder): ReminderRow {
  return {
    id: reminder.id,
    warranty_id: reminder.warrantyId,
    offset_days: reminder.offsetDays,
    fire_at: reminder.fireAt,
    notification_id: reminder.notificationId ?? null,
    status: reminder.status,
    created_at: reminder.createdAt,
  };
}
