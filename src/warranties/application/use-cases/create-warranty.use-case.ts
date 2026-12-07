import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { Warranty, type CreateWarrantyData } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface CreateWarrantyUseCaseDependencies {
  repository: WarrantyRepository;
  productRepository: ProductRepository;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

export class CreateWarrantyUseCase {
  private readonly repository: WarrantyRepository;
  private readonly productRepository: ProductRepository;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    productRepository,
    idGenerator,
    dateProvider,
  }: CreateWarrantyUseCaseDependencies) {
    this.repository = repository;
    this.productRepository = productRepository;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(
    input: Omit<CreateWarrantyData, 'id' | 'isArchived' | 'createdAt' | 'updatedAt'>,
  ): Promise<Warranty> {
    const product = await this.productRepository.findById(normalizedId(input.productId));

    if (!product) throw new NotFoundError('Producto no encontrado');

    const today = this.dateProvider.today();
    const warranty = Warranty.createForProduct(product, {
      ...input,
      id: this.idGenerator.generate(),
      isArchived: false,
      createdAt: today,
      updatedAt: today,
    });

    await this.repository.save(warranty);

    return warranty;
  }
}
