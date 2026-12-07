import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { ConflictError, NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface DeleteCategoryUseCaseDependencies {
  repository: CategoryRepository;
  productRepository: ProductRepository;
}

export class DeleteCategoryUseCase {
  private readonly repository: CategoryRepository;
  private readonly productRepository: ProductRepository;

  constructor({ repository, productRepository }: DeleteCategoryUseCaseDependencies) {
    this.repository = repository;
    this.productRepository = productRepository;
  }

  async execute(id: string): Promise<void> {
    const category = await this.repository.findById(normalizedId(id));

    if (!category) throw new NotFoundError('Categoría no encontrada');

    const products = await this.productRepository.findByCategoryId(category.id);

    if (products.length > 0)
      throw new ConflictError('No se puede eliminar una categoría que tiene productos');

    await this.repository.delete(category.id);
  }
}
