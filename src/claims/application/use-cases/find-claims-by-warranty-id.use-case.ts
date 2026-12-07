import type { Claim } from '@/claims/domain/entities/claim.entity';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface FindClaimsByWarrantyIdUseCaseDependencies {
  repository: ClaimRepository;
}

export class FindClaimsByWarrantyIdUseCase {
  private readonly repository: ClaimRepository;

  constructor({ repository }: FindClaimsByWarrantyIdUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(warrantyId: string): Promise<Claim[]> {
    return this.repository.findByWarrantyId(normalizedId(warrantyId));
  }
}
