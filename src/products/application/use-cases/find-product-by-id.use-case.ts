import type { Product } from '@/products/domain/entities/product.entity';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface FindProductByIdUseCaseDependencies {
  repository: ProductRepository;
}

export class FindProductByIdUseCase {
  private readonly repository: ProductRepository;

  constructor({ repository }: FindProductByIdUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(id: string): Promise<Product> {
    const product = await this.repository.findById(normalizedId(id));

    if (!product) throw new NotFoundError('Producto no encontrado');

    return product;
  }
}
