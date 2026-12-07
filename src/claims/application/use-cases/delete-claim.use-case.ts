import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export class DeleteClaimUseCase {
  private readonly repository: ClaimRepository;

  constructor(repository: ClaimRepository) {
    this.repository = repository;
  }

  async execute(id: string): Promise<void> {
    const claim = await this.repository.findById(normalizedId(id));

    if (!claim) throw new NotFoundError('Reclamo no encontrado');

    await this.repository.delete(claim.id);
  }
}
