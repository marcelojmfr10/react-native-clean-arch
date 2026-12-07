import type { Claim } from '@/claims/domain/entities/claim.entity';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';

export interface FindAllClaimsUseCaseDependencies {
  repository: ClaimRepository;
}

export class FindAllClaimsUseCase {
  private readonly repository: ClaimRepository;

  constructor({ repository }: FindAllClaimsUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(): Promise<Claim[]> {
    return this.repository.findAll();
  }
}
