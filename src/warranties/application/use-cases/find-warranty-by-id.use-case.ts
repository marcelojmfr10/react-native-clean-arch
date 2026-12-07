import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { Warranty } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export class FindWarrantyByIdUseCase {
  private readonly repository: WarrantyRepository;

  constructor(repository: WarrantyRepository) {
    this.repository = repository;
  }

  async execute(id: string): Promise<Warranty> {
    const warranty = await this.repository.findById(normalizedId(id));

    if (!warranty) throw new NotFoundError('Garantía no encontrada');

    return warranty;
  }
}
