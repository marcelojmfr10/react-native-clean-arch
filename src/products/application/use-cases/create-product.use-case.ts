import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { Product, type CreateProductData } from '@/products/domain/entities/product.entity';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';

export interface CreateProductUseCaseDependencies {
  repository: ProductRepository;
  categoryRepository: CategoryRepository;
  storeRepository: StoreRepository;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

export class CreateProductUseCase {
  private readonly repository: ProductRepository;
  private readonly categoryRepository: CategoryRepository;
  private readonly storeRepository: StoreRepository;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    categoryRepository,
    storeRepository,
    idGenerator,
    dateProvider,
  }: CreateProductUseCaseDependencies) {
    this.repository = repository;
    this.categoryRepository = categoryRepository;
    this.storeRepository = storeRepository;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(
    input: Omit<CreateProductData, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Product> {
    const today = this.dateProvider.today();
    const product = Product.create({
      ...input,
      id: this.idGenerator.generate(),
      createdAt: today,
      updatedAt: today,
    });

    if (!(await this.categoryRepository.findById(product.categoryId)))
      throw new NotFoundError('Categoría no encontrada');

    if (product.storeId && !(await this.storeRepository.findById(product.storeId)))
      throw new NotFoundError('Tienda no encontrada');

    await this.repository.save(product);

    return product;
  }
}
