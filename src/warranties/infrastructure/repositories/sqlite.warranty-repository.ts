import type { SQLiteDatabase } from 'expo-sqlite';

import type { Warranty } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';
import {
  toWarranty,
  toWarrantyRow,
  type WarrantyRow,
} from '@/warranties/infrastructure/mappers/warranty.mapper';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteWarrantyRepository implements WarrantyRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async findById(id: string): Promise<Warranty | undefined> {
    const row = await this.database.getFirstAsync<WarrantyRow>(
      'SELECT * FROM warranties WHERE id = ?',
      [normalizedId(id)],
    );

    return row ? toWarranty(row) : undefined;
  }

  async findByProductId(productId: string): Promise<Warranty[]> {
    const rows = await this.database.getAllAsync<WarrantyRow>(
      'SELECT * FROM warranties WHERE product_id = ? ORDER BY start_date DESC, rowid DESC',
      [normalizedId(productId)],
    );

    return rows.map(toWarranty);
  }

  async findAll(): Promise<Warranty[]> {
    const rows = await this.database.getAllAsync<WarrantyRow>(
      'SELECT * FROM warranties ORDER BY start_date DESC, rowid DESC',
    );

    return rows.map(toWarranty);
  }

  async save(warranty: Warranty): Promise<void> {
    try {
      await upsertRow(this.database, 'warranties', toWarrantyRow(warranty));
    } catch (error) {
      throw translateForeignKeyError(
        error,
        new NotFoundError('El producto de la garantía no existe'),
      );
    }
  }

  // Las claves foráneas eliminan en cascada sus recordatorios, reclamos y adjuntos.
  async delete(id: string): Promise<void> {
    await this.database.runAsync('DELETE FROM warranties WHERE id = ?', [normalizedId(id)]);
  }
}
