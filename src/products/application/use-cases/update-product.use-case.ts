import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { Product, type CreateProductData } from '@/products/domain/entities/product.entity';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';
import { Warranty } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface UpdateProductUseCaseDependencies {
  repository: ProductRepository;
  categoryRepository: CategoryRepository;
  storeRepository: StoreRepository;
  warrantyRepository: WarrantyRepository;
  dateProvider: DateProvider;
}

export class UpdateProductUseCase {
  private readonly repository: ProductRepository;
  private readonly categoryRepository: CategoryRepository;
  private readonly storeRepository: StoreRepository;
  private readonly warrantyRepository: WarrantyRepository;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    categoryRepository,
    storeRepository,
    warrantyRepository,
    dateProvider,
  }: UpdateProductUseCaseDependencies) {
    this.repository = repository;
    this.categoryRepository = categoryRepository;
    this.storeRepository = storeRepository;
    this.warrantyRepository = warrantyRepository;
    this.dateProvider = dateProvider;
  }

  // Reemplaza todos los datos editables: un opcional que no llega queda sin valor.
  async execute(input: Omit<CreateProductData, 'createdAt' | 'updatedAt'>): Promise<Product> {
    const current = await this.repository.findById(normalizedId(input.id));

    if (!current) throw new NotFoundError('Producto no encontrado');

    const product = Product.create({
      ...input,
      createdAt: current.createdAt,
      updatedAt: this.dateProvider.today(),
    });

    if (!(await this.categoryRepository.findById(product.categoryId)))
      throw new NotFoundError('Categoría no encontrada');

    if (product.storeId && !(await this.storeRepository.findById(product.storeId)))
      throw new NotFoundError('Tienda no encontrada');

    // Si cambia la fecha de compra, sus garantías deben seguir siendo válidas.
    for (const warranty of await this.warrantyRepository.findByProductId(product.id))
      Warranty.createForProduct(product, warranty);

    await this.repository.save(product);

    return product;
  }
}
