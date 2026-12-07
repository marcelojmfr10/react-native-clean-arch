import type { Warranty } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface FindAllWarrantiesUseCaseDependencies {
  repository: WarrantyRepository;
}

export class FindAllWarrantiesUseCase {
  private readonly repository: WarrantyRepository;

  constructor({ repository }: FindAllWarrantiesUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(): Promise<Warranty[]> {
    return this.repository.findAll();
  }
}
