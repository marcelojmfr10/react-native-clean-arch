import type { Category } from '@/categories/domain/entities/category.entity';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export class FindCategoryByIdUseCase {
  private readonly repository: CategoryRepository;

  constructor(repository: CategoryRepository) {
    this.repository = repository;
  }

  async execute(id: string): Promise<Category> {
    const category = await this.repository.findById(normalizedId(id));

    if (!category) throw new NotFoundError('Categoría no encontrada');

    return category;
  }
}
