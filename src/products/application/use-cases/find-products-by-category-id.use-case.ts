import type { Product } from '@/products/domain/entities/product.entity';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface FindProductsByCategoryIdUseCaseDependencies {
  repository: ProductRepository;
}

export class FindProductsByCategoryIdUseCase {
  private readonly repository: ProductRepository;

  constructor({ repository }: FindProductsByCategoryIdUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(categoryId: string): Promise<Product[]> {
    return this.repository.findByCategoryId(normalizedId(categoryId));
  }
}
