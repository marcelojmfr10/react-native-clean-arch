import { Category, type CreateCategoryData } from '@/categories/domain/entities/category.entity';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface UpdateCategoryUseCaseDependencies {
  repository: CategoryRepository;
}

export class UpdateCategoryUseCase {
  private readonly repository: CategoryRepository;

  constructor({ repository }: UpdateCategoryUseCaseDependencies) {
    this.repository = repository;
  }

  // Reemplaza todos los datos editables.
  async execute(input: Omit<CreateCategoryData, 'isSystem' | 'createdAt'>): Promise<Category> {
    const current = await this.repository.findById(normalizedId(input.id));

    if (!current) throw new NotFoundError('Categoría no encontrada');

    const category = Category.create({
      ...input,
      isSystem: current.isSystem,
      createdAt: current.createdAt,
    });

    await this.repository.save(category);

    return category;
  }
}
