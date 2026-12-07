import type { Warranty } from '@/warranties/domain/entities/warranty.entity';

export interface WarrantyRepository {
  findById(id: string): Promise<Warranty | undefined>;
  findByProductId(productId: string): Promise<Warranty[]>;
  // Incluye las archivadas.
  findAll(): Promise<Warranty[]>;
  // Crea la garantía o, si el id ya existe, la reemplaza.
  save(warranty: Warranty): Promise<void>;
  // Elimina también sus recordatorios, sus reclamos y los adjuntos de la garantía y de esos reclamos.
  delete(id: string): Promise<void>;
}
