import type { Claim } from '@/claims/domain/entities/claim.entity';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface FindClaimByIdUseCaseDependencies {
  repository: ClaimRepository;
}

export class FindClaimByIdUseCase {
  private readonly repository: ClaimRepository;

  constructor({ repository }: FindClaimByIdUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(id: string): Promise<Claim> {
    const claim = await this.repository.findById(normalizedId(id));

    if (!claim) throw new NotFoundError('Reclamo no encontrado');

    return claim;
  }
}
