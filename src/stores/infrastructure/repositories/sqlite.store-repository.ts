import type { SQLiteDatabase } from 'expo-sqlite';

import type { Store } from '@/stores/domain/entities/store.entity';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';
import { toStore, toStoreRow, type StoreRow } from '@/stores/infrastructure/mappers/store.mapper';
import { ConflictError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteStoreRepository implements StoreRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async findById(id: string): Promise<Store | undefined> {
    const row = await this.database.getFirstAsync<StoreRow>('SELECT * FROM stores WHERE id = ?', [
      normalizedId(id),
    ]);

    return row ? toStore(row) : undefined;
  }

  async findAll(): Promise<Store[]> {
    const rows = await this.database.getAllAsync<StoreRow>(
      'SELECT * FROM stores ORDER BY name COLLATE NOCASE, rowid',
    );

    return rows.map(toStore);
  }

  async save(store: Store): Promise<void> {
    await upsertRow(this.database, 'stores', toStoreRow(store));
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.runAsync('DELETE FROM stores WHERE id = ?', [normalizedId(id)]);
    } catch (error) {
      throw translateForeignKeyError(
        error,
        new ConflictError('No se puede eliminar una tienda que tiene productos'),
      );
    }
  }
}
