import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { Warranty } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface UnarchiveWarrantyUseCaseDependencies {
  repository: WarrantyRepository;
  dateProvider: DateProvider;
}

export class UnarchiveWarrantyUseCase {
  private readonly repository: WarrantyRepository;
  private readonly dateProvider: DateProvider;

  constructor({ repository, dateProvider }: UnarchiveWarrantyUseCaseDependencies) {
    this.repository = repository;
    this.dateProvider = dateProvider;
  }

  async execute(id: string): Promise<Warranty> {
    const current = await this.repository.findById(normalizedId(id));

    if (!current) throw new NotFoundError('Garantía no encontrada');

    const warranty = Warranty.create({
      ...current,
      isArchived: false,
      updatedAt: this.dateProvider.today(),
    });

    await this.repository.save(warranty);

    return warranty;
  }
}
