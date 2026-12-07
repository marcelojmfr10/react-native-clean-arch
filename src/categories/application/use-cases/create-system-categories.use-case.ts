import { Category } from '@/categories/domain/entities/category.entity';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { systemCategories } from '@/categories/domain/value-objects/system-categories.value-object';
import type { DateProvider } from '@/shared/domain/services/date.provider';

export interface CreateSystemCategoriesUseCaseDependencies {
  repository: CategoryRepository;
  dateProvider: DateProvider;
}

// Crea las categorías iniciales que falten; no cambia las que ya existen.
export class CreateSystemCategoriesUseCase {
  private readonly repository: CategoryRepository;
  private readonly dateProvider: DateProvider;

  constructor({ repository, dateProvider }: CreateSystemCategoriesUseCaseDependencies) {
    this.repository = repository;
    this.dateProvider = dateProvider;
  }

  async execute(): Promise<void> {
    for (const data of systemCategories)
      if (!(await this.repository.findById(data.id)))
        await this.repository.save(
          Category.create({ ...data, isSystem: true, createdAt: this.dateProvider.today() }),
        );
  }
}
