import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';
import { parseIsoDate, type IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { normalizedOptionalText } from '@/shared/domain/value-objects/optional-text.value-object';
import { isWarrantyExpired, type Warranty } from '@/warranties/domain/entities/warranty.entity';

const claimStatuses = ['open', 'in_progress', 'resolved', 'rejected'] as const;
export type ClaimStatus = (typeof claimStatuses)[number];

export interface CreateClaimData {
  id: string;
  warrantyId: string;
  issue: string;
  status?: ClaimStatus;
  ticketNumber?: string;
  openedAt: IsoDate;
  resolvedAt?: IsoDate;
  resolution?: string;
  updatedAt?: IsoDate;
}

export class Claim {
  readonly id: string;
  readonly warrantyId: string;
  readonly issue: string;
  readonly status: ClaimStatus;
  readonly ticketNumber?: string;
  readonly openedAt: IsoDate;
  readonly resolvedAt?: IsoDate;
  readonly resolution?: string;
  readonly updatedAt: IsoDate;

  private constructor(claim: CreateClaimData & { status: ClaimStatus; updatedAt: IsoDate }) {
    this.id = claim.id;
    this.warrantyId = claim.warrantyId;
    this.issue = claim.issue;
    this.status = claim.status;
    this.ticketNumber = claim.ticketNumber;
    this.openedAt = claim.openedAt;
    this.resolvedAt = claim.resolvedAt;
    this.resolution = claim.resolution;
    this.updatedAt = claim.updatedAt;

    Object.freeze(this);
  }

  // Valida el reclamo por sí solo; sirve para actualizarlo o reconstruirlo aunque la garantía ya haya vencido.
  static create(input: CreateClaimData): Claim {
    const { status = 'open', resolvedAt } = input;
    const cleanIssue = input.issue.trim();

    if (!cleanIssue) throw new ValidationError('La descripción del problema es obligatoria');

    if (!claimStatuses.includes(status))
      throw new ValidationError(`El status ${status} no es válido`);

    if ((status === 'resolved' || status === 'rejected') && !resolvedAt)
      throw new ValidationError('Un reclamo resuelto o rechazado debe tener fecha de resolución');

    return new Claim({
      id: parseEntityId(input.id),
      warrantyId: parseEntityId(input.warrantyId, 'warrantyId'),
      issue: cleanIssue,
      status,
      ticketNumber: normalizedOptionalText(input.ticketNumber),
      openedAt: parseIsoDate(input.openedAt, 'openedAt'),
      resolvedAt: resolvedAt === undefined ? undefined : parseIsoDate(resolvedAt, 'resolvedAt'),
      resolution: normalizedOptionalText(input.resolution),
      updatedAt: parseIsoDate(input.updatedAt ?? input.openedAt, 'updatedAt'),
    });
  }

  // Para abrir uno nuevo: la garantía no puede estar vencida el día de apertura.
  static open(
    warranty: Pick<Warranty, 'id' | 'endDate'>,
    input: Pick<CreateClaimData, 'id' | 'issue' | 'ticketNumber' | 'openedAt'>,
  ): Claim {
    const claim = Claim.create({
      id: input.id,
      warrantyId: warranty.id,
      issue: input.issue,
      ticketNumber: input.ticketNumber,
      openedAt: input.openedAt,
    });

    if (isWarrantyExpired(warranty, claim.openedAt))
      throw new ValidationError('No se puede abrir un reclamo sobre una garantía vencida');

    return claim;
  }
}
