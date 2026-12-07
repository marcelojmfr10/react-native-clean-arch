import {
  Claim,
  type ClaimStatus,
  type CreateClaimData,
} from '@/claims/domain/entities/claim.entity';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface UpdateClaimUseCaseDependencies {
  repository: ClaimRepository;
  dateProvider: DateProvider;
}

export class UpdateClaimUseCase {
  private readonly repository: ClaimRepository;
  private readonly dateProvider: DateProvider;

  constructor({ repository, dateProvider }: UpdateClaimUseCaseDependencies) {
    this.repository = repository;
    this.dateProvider = dateProvider;
  }

  // Reemplaza todos los datos editables: un opcional que no llega queda sin valor. El status es
  // obligatorio para que omitirlo no reabra el reclamo.
  async execute(
    input: Omit<CreateClaimData, 'warrantyId' | 'status' | 'openedAt' | 'updatedAt'> & {
      status: ClaimStatus;
    },
  ): Promise<Claim> {
    const current = await this.repository.findById(normalizedId(input.id));

    if (!current) throw new NotFoundError('Reclamo no encontrado');

    const claim = Claim.create({
      ...input,
      warrantyId: current.warrantyId,
      openedAt: current.openedAt,
      updatedAt: this.dateProvider.today(),
    });

    await this.repository.save(claim);

    return claim;
  }
}
