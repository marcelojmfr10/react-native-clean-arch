import type { Claim } from '@/claims/domain/entities/claim.entity';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';

export class FindAllClaimsUseCase {
  private readonly repository: ClaimRepository;

  constructor(repository: ClaimRepository) {
    this.repository = repository;
  }

  async execute(): Promise<Claim[]> {
    return this.repository.findAll();
  }
}
