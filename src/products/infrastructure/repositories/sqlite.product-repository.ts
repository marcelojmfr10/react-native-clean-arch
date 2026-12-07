import type { SQLiteDatabase } from 'expo-sqlite';

import type { Product } from '@/products/domain/entities/product.entity';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import {
  toProduct,
  toProductRow,
  type ProductRow,
} from '@/products/infrastructure/mappers/product.mapper';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { translateForeignKeyError } from '@/shared/infrastructure/sqlite/translate-foreign-key-error';
import { upsertRow } from '@/shared/infrastructure/sqlite/upsert-row';

export class SqliteProductRepository implements ProductRepository {
  private readonly database: SQLiteDatabase;

  constructor(database: SQLiteDatabase) {
    this.database = database;
  }

  async findById(id: string): Promise<Product | undefined> {
    const row = await this.database.getFirstAsync<ProductRow>(
      'SELECT * FROM products WHERE id = ?',
      [normalizedId(id)],
    );

    return row ? toProduct(row) : undefined;
  }

  async findByCategoryId(categoryId: string): Promise<Product[]> {
    const rows = await this.database.getAllAsync<ProductRow>(
      'SELECT * FROM products WHERE category_id = ? ORDER BY purchase_date DESC, rowid DESC',
      [normalizedId(categoryId)],
    );

    return rows.map(toProduct);
  }

  async findByStoreId(storeId: string): Promise<Product[]> {
    const rows = await this.database.getAllAsync<ProductRow>(
      'SELECT * FROM products WHERE store_id = ? ORDER BY purchase_date DESC, rowid DESC',
      [normalizedId(storeId)],
    );

    return rows.map(toProduct);
  }

  async findAll(): Promise<Product[]> {
    const rows = await this.database.getAllAsync<ProductRow>(
      'SELECT * FROM products ORDER BY purchase_date DESC, rowid DESC',
    );

    return rows.map(toProduct);
  }

  async save(product: Product): Promise<void> {
    try {
      await upsertRow(this.database, 'products', toProductRow(product));
    } catch (error) {
      throw translateForeignKeyError(
        error,
        new NotFoundError('La categoría o la tienda del producto no existe'),
      );
    }
  }

  // Las claves foráneas eliminan en cascada sus garantías, recordatorios, reclamos y adjuntos.
  async delete(id: string): Promise<void> {
    await this.database.runAsync('DELETE FROM products WHERE id = ?', [normalizedId(id)]);
  }
}
