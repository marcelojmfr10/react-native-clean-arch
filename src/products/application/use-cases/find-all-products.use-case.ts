import type { Product } from '@/products/domain/entities/product.entity';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';

export interface FindAllProductsUseCaseDependencies {
  repository: ProductRepository;
}

export class FindAllProductsUseCase {
  private readonly repository: ProductRepository;

  constructor({ repository }: FindAllProductsUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(): Promise<Product[]> {
    return this.repository.findAll();
  }
}
