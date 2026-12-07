import { Claim, type CreateClaimData } from '@/claims/domain/entities/claim.entity';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface OpenClaimUseCaseDependencies {
  repository: ClaimRepository;
  warrantyRepository: WarrantyRepository;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

export class OpenClaimUseCase {
  private readonly repository: ClaimRepository;
  private readonly warrantyRepository: WarrantyRepository;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    warrantyRepository,
    idGenerator,
    dateProvider,
  }: OpenClaimUseCaseDependencies) {
    this.repository = repository;
    this.warrantyRepository = warrantyRepository;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  // Sin openedAt, el reclamo se abre hoy.
  async execute(
    input: Pick<CreateClaimData, 'warrantyId' | 'issue' | 'ticketNumber'> &
      Partial<Pick<CreateClaimData, 'openedAt'>>,
  ): Promise<Claim> {
    const warranty = await this.warrantyRepository.findById(normalizedId(input.warrantyId));

    if (!warranty) throw new NotFoundError('Garantía no encontrada');

    const claim = Claim.open(warranty, {
      id: this.idGenerator.generate(),
      issue: input.issue,
      ticketNumber: input.ticketNumber,
      openedAt: input.openedAt ?? this.dateProvider.today(),
    });

    await this.repository.save(claim);

    return claim;
  }
}
