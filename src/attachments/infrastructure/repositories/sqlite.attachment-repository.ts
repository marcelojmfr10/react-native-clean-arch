import type { SQLiteDatabase } from 'expo-sqlite';

import type { Attachment, AttachmentOwner } from '@/attachments/domain/entities/attachment.entity';
import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import {
  toAttachment,
  toAttachmentRow,
  type AttachmentRow,
} from '@/attachments/infrastructure/mappers/attachment.mapper';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteAttachmentRepository implements AttachmentRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async findById(id: string): Promise<Attachment | undefined> {
    const row = await this.database.getFirstAsync<AttachmentRow>(
      'SELECT * FROM attachments WHERE id = ?',
      [normalizedId(id)],
    );

    return row ? toAttachment(row) : undefined;
  }

  async findByOwner(ownerType: AttachmentOwner, ownerId: string): Promise<Attachment[]> {
    const rows = await this.database.getAllAsync<AttachmentRow>(
      'SELECT * FROM attachments WHERE owner_type = ? AND owner_id = ? ORDER BY created_at, rowid',
      [ownerType, normalizedId(ownerId)],
    );

    return rows.map(toAttachment);
  }

  async save(attachment: Attachment): Promise<void> {
    try {
      await upsertRow(this.database, 'attachments', toAttachmentRow(attachment));
    } catch (error) {
      throw translateForeignKeyError(error, new NotFoundError('El dueño del adjunto no existe'));
    }
  }

  async delete(id: string): Promise<void> {
    await this.database.runAsync('DELETE FROM attachments WHERE id = ?', [normalizedId(id)]);
  }
}
