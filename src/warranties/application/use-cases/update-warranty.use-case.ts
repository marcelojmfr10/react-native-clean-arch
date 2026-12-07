import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { Warranty, type CreateWarrantyData } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface UpdateWarrantyUseCaseDependencies {
  repository: WarrantyRepository;
  productRepository: ProductRepository;
  dateProvider: DateProvider;
}

export class UpdateWarrantyUseCase {
  private readonly repository: WarrantyRepository;
  private readonly productRepository: ProductRepository;
  private readonly dateProvider: DateProvider;

  constructor({ repository, productRepository, dateProvider }: UpdateWarrantyUseCaseDependencies) {
    this.repository = repository;
    this.productRepository = productRepository;
    this.dateProvider = dateProvider;
  }

  // Reemplaza todos los datos editables: un opcional que no llega queda sin valor.
  async execute(
    input: Omit<CreateWarrantyData, 'productId' | 'isArchived' | 'createdAt' | 'updatedAt'>,
  ): Promise<Warranty> {
    const current = await this.repository.findById(normalizedId(input.id));

    if (!current) throw new NotFoundError('Garantía no encontrada');

    const product = await this.productRepository.findById(current.productId);

    if (!product) throw new NotFoundError('Producto no encontrado');

    const warranty = Warranty.createForProduct(product, {
      ...input,
      isArchived: current.isArchived,
      createdAt: current.createdAt,
      updatedAt: this.dateProvider.today(),
    });

    await this.repository.save(warranty);

    return warranty;
  }
}
