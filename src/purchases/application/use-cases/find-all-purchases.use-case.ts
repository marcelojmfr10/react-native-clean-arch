import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import type { PurchaseRepository } from '@/purchases/domain/repositories/purchase.repository';

export interface FindAllPurchasesUseCaseDependencies {
  repository: PurchaseRepository;
}

export class FindAllPurchasesUseCase {
  private readonly repository: PurchaseRepository;

  constructor({ repository }: FindAllPurchasesUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(): Promise<Purchase[]> {
    return this.repository.findAll();
  }
}
