import { Category, type CreateCategoryData } from '@/categories/domain/entities/category.entity';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';

export interface CreateCategoryUseCaseDependencies {
  repository: CategoryRepository;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

export class CreateCategoryUseCase {
  private readonly repository: CategoryRepository;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({ repository, idGenerator, dateProvider }: CreateCategoryUseCaseDependencies) {
    this.repository = repository;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(
    input: Omit<CreateCategoryData, 'id' | 'isSystem' | 'createdAt'>,
  ): Promise<Category> {
    const category = Category.create({
      ...input,
      id: this.idGenerator.generate(),
      isSystem: false,
      createdAt: this.dateProvider.today(),
    });

    await this.repository.save(category);

    return category;
  }
}
