import type { Category } from '@/categories/domain/entities/category.entity';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';

export interface FindAllCategoriesUseCaseDependencies {
  repository: CategoryRepository;
}

export class FindAllCategoriesUseCase {
  private readonly repository: CategoryRepository;

  constructor({ repository }: FindAllCategoriesUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(): Promise<Category[]> {
    return this.repository.findAll();
  }
}
