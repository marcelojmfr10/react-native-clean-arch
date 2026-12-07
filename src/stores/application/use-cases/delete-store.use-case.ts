import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { ConflictError, NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';

export interface DeleteStoreUseCaseDependencies {
  repository: StoreRepository;
  productRepository: ProductRepository;
}

export class DeleteStoreUseCase {
  private readonly repository: StoreRepository;
  private readonly productRepository: ProductRepository;

  constructor({ repository, productRepository }: DeleteStoreUseCaseDependencies) {
    this.repository = repository;
    this.productRepository = productRepository;
  }

  async execute(id: string): Promise<void> {
    const store = await this.repository.findById(normalizedId(id));

    if (!store) throw new NotFoundError('Tienda no encontrada');

    const products = await this.productRepository.findByStoreId(store.id);

    if (products.length > 0)
      throw new ConflictError('No se puede eliminar una tienda que tiene productos');

    await this.repository.delete(store.id);
  }
}
