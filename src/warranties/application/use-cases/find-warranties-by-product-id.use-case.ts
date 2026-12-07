import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { Warranty } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export class FindWarrantiesByProductIdUseCase {
  private readonly repository: WarrantyRepository;

  constructor(repository: WarrantyRepository) {
    this.repository = repository;
  }

  async execute(productId: string): Promise<Warranty[]> {
    return this.repository.findByProductId(normalizedId(productId));
  }
}
