import type { Category } from '@/categories/domain/entities/category.entity';

export interface CategoryRepository {
  findById(id: string): Promise<Category | undefined>;
  findAll(): Promise<Category[]>;
  // Crea la categoría o, si el id ya existe, la reemplaza.
  save(category: Category): Promise<void>;
  delete(id: string): Promise<void>;
}
