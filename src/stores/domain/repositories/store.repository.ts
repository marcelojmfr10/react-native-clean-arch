import type { Store } from '@/stores/domain/entities/store.entity';

export interface StoreRepository {
  findById(id: string): Promise<Store | undefined>;
  findAll(): Promise<Store[]>;
  // Crea la tienda o, si el id ya existe, la reemplaza.
  save(store: Store): Promise<void>;
  delete(id: string): Promise<void>;
}
