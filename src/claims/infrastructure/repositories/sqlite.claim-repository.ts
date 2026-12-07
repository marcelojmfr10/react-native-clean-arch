import type { SQLiteDatabase } from 'expo-sqlite';

import type { Claim } from '@/claims/domain/entities/claim.entity';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';
import { toClaim, toClaimRow, type ClaimRow } from '@/claims/infrastructure/mappers/claim.mapper';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteClaimRepository implements ClaimRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async findById(id: string): Promise<Claim | undefined> {
    const row = await this.database.getFirstAsync<ClaimRow>('SELECT * FROM claims WHERE id = ?', [
      normalizedId(id),
    ]);

    return row ? toClaim(row) : undefined;
  }

  async findByWarrantyId(warrantyId: string): Promise<Claim[]> {
    const rows = await this.database.getAllAsync<ClaimRow>(
      'SELECT * FROM claims WHERE warranty_id = ? ORDER BY opened_at DESC, rowid DESC',
      [normalizedId(warrantyId)],
    );

    return rows.map(toClaim);
  }

  async findAll(): Promise<Claim[]> {
    const rows = await this.database.getAllAsync<ClaimRow>(
      'SELECT * FROM claims ORDER BY opened_at DESC, rowid DESC',
    );

    return rows.map(toClaim);
  }

  async save(claim: Claim): Promise<void> {
    try {
      await upsertRow(this.database, 'claims', toClaimRow(claim));
    } catch (error) {
      throw translateForeignKeyError(error, new NotFoundError('La garantía del reclamo no existe'));
    }
  }

  // Las claves foráneas eliminan en cascada sus adjuntos.
  async delete(id: string): Promise<void> {
    await this.database.runAsync('DELETE FROM claims WHERE id = ?', [normalizedId(id)]);
  }
}
