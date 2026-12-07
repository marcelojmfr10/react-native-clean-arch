import type { SQLiteDatabase } from 'expo-sqlite';

import type { Settings } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';
import {
  toSettings,
  toSettingsRow,
  type SettingsRow,
} from '@/settings/infrastructure/mappers/settings.mapper';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteSettingsRepository implements SettingsRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async find(): Promise<Settings | undefined> {
    const row = await this.database.getFirstAsync<SettingsRow>('SELECT * FROM settings');

    return row ? toSettings(row) : undefined;
  }

  async save(settings: Settings): Promise<void> {
    await upsertRow(this.database, 'settings', toSettingsRow(settings));
  }
}
