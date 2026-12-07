import type { Product } from '@/products/domain/entities/product.entity';

export interface ProductRepository {
  findById(id: string): Promise<Product | undefined>;
  findByCategoryId(categoryId: string): Promise<Product[]>;
  findByStoreId(storeId: string): Promise<Product[]>;
  findAll(): Promise<Product[]>;
  // Crea el producto o, si el id ya existe, lo reemplaza.
  save(product: Product): Promise<void>;
  // Elimina el agregado completo: también sus garantías, recordatorios, reclamos y adjuntos.
  delete(id: string): Promise<void>;
}
