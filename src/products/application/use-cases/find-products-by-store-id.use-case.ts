import type { Product } from '@/products/domain/entities/product.entity';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export class FindProductsByStoreIdUseCase {
  private readonly repository: ProductRepository;

  constructor(repository: ProductRepository) {
    this.repository = repository;
  }

  async execute(storeId: string): Promise<Product[]> {
    return this.repository.findByStoreId(normalizedId(storeId));
  }
}
