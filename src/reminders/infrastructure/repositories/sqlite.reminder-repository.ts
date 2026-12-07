import type { SQLiteDatabase } from 'expo-sqlite';

import type { Reminder, ReminderStatus } from '@/reminders/domain/entities/reminder.entity';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import {
  toReminder,
  toReminderRow,
  type ReminderRow,
} from '@/reminders/infrastructure/mappers/reminder.mapper';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteReminderRepository implements ReminderRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async findById(id: string): Promise<Reminder | undefined> {
    const row = await this.database.getFirstAsync<ReminderRow>(
      'SELECT * FROM reminders WHERE id = ?',
      [normalizedId(id)],
    );

    return row ? toReminder(row) : undefined;
  }

  async findByWarrantyId(warrantyId: string): Promise<Reminder[]> {
    const rows = await this.database.getAllAsync<ReminderRow>(
      'SELECT * FROM reminders WHERE warranty_id = ? ORDER BY fire_at, rowid',
      [normalizedId(warrantyId)],
    );

    return rows.map(toReminder);
  }

  async findByStatus(status: ReminderStatus): Promise<Reminder[]> {
    const rows = await this.database.getAllAsync<ReminderRow>(
      'SELECT * FROM reminders WHERE status = ? ORDER BY fire_at, rowid',
      [status],
    );

    return rows.map(toReminder);
  }

  async save(reminder: Reminder): Promise<void> {
    try {
      await upsertRow(this.database, 'reminders', toReminderRow(reminder));
    } catch (error) {
      throw translateForeignKeyError(
        error,
        new NotFoundError('La garantía del recordatorio no existe'),
      );
    }
  }

  async delete(id: string): Promise<void> {
    await this.database.runAsync('DELETE FROM reminders WHERE id = ?', [normalizedId(id)]);
  }
}
