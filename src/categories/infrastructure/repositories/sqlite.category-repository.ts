import type { SQLiteDatabase } from 'expo-sqlite';

import type { Category } from '@/categories/domain/entities/category.entity';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import {
  toCategory,
  toCategoryRow,
  type CategoryRow,
} from '@/categories/infrastructure/mappers/category.mapper';
import { ConflictError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteCategoryRepository implements CategoryRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async findById(id: string): Promise<Category | undefined> {
    const row = await this.database.getFirstAsync<CategoryRow>(
      'SELECT * FROM categories WHERE id = ?',
      [normalizedId(id)],
    );

    return row ? toCategory(row) : undefined;
  }

  async findAll(): Promise<Category[]> {
    const rows = await this.database.getAllAsync<CategoryRow>(
      'SELECT * FROM categories ORDER BY name COLLATE NOCASE, rowid',
    );

    return rows.map(toCategory);
  }

  async save(category: Category): Promise<void> {
    await upsertRow(this.database, 'categories', toCategoryRow(category));
  }

  async delete(id: string): Promise<void> {
    try {
      await this.database.runAsync('DELETE FROM categories WHERE id = ?', [normalizedId(id)]);
    } catch (error) {
      throw translateForeignKeyError(
        error,
        new ConflictError('No se puede eliminar una categoría que tiene productos'),
      );
    }
  }
}
