import type { SQLiteDatabase } from 'expo-sqlite';
import { beforeEach, describe, expect, test } from 'vitest';

import { Settings, type CreateSettingsData } from '@/settings/domain/entities/settings.entity';
import { SqliteSettingsRepository } from '@/settings/infrastructure/repositories/sqlite.settings-repository';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';

const createSettings = (data: Partial<CreateSettingsData> = {}) =>
  Settings.create({
    currency: 'MXN',
    locale: 'es-MX',
    reminderOffsetsDays: [30, 7, 1],
    notificationsEnabled: true,
    theme: 'system',
    expiringThresholdDays: 30,
    defaultWarrantyMonths: 12,
    ...data,
  });

describe('SqliteSettingsRepository', () => {
  let database: SQLiteDatabase;
  let repository: SqliteSettingsRepository;

  beforeEach(async () => {
    database = await createTestDatabase();
    repository = new SqliteSettingsRepository(database);
  });

  test('devuelve undefined cuando no se ha guardado ninguna configuración', async () => {
    await expect(repository.find()).resolves.toBeUndefined();
  });

  test('guarda y recupera la configuración', async () => {
    await repository.save(createSettings());

    await expect(repository.find()).resolves.toEqual(createSettings());
  });

  test('reemplaza la configuración anterior y mantiene una sola fila', async () => {
    const updated = createSettings({ theme: 'dark', notificationsEnabled: false });
    await repository.save(createSettings());

    await repository.save(updated);

    await expect(repository.find()).resolves.toEqual(updated);
    await expect(database.getAllAsync('SELECT id FROM settings')).resolves.toEqual([{ id: 1 }]);
  });
});
