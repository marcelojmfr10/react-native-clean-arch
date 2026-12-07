import type { Claim } from '@/claims/domain/entities/claim.entity';

export interface ClaimRepository {
  findById(id: string): Promise<Claim | undefined>;
  findByWarrantyId(warrantyId: string): Promise<Claim[]>;
  findAll(): Promise<Claim[]>;
  // Crea el reclamo o, si el id ya existe, lo reemplaza.
  save(claim: Claim): Promise<void>;
  // Elimina también sus adjuntos.
  delete(id: string): Promise<void>;
}
