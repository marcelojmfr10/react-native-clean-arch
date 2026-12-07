import { Claim, type ClaimStatus } from '@/claims/domain/entities/claim.entity';

// Fila de la tabla claims. Es un type y no una interface para poder pasarla a upsertRow.
export type ClaimRow = {
  id: string;
  warranty_id: string;
  issue: string;
  status: ClaimStatus;
  ticket_number: string | null;
  opened_at: string;
  resolved_at: string | null;
  resolution: string | null;
  updated_at: string;
};

export function toClaim(row: ClaimRow): Claim {
  return Claim.create({
    id: row.id,
    warrantyId: row.warranty_id,
    issue: row.issue,
    status: row.status,
    ticketNumber: row.ticket_number ?? undefined,
    openedAt: row.opened_at,
    resolvedAt: row.resolved_at ?? undefined,
    resolution: row.resolution ?? undefined,
    updatedAt: row.updated_at,
  });
}

export function toClaimRow(claim: Claim): ClaimRow {
  return {
    id: claim.id,
    warranty_id: claim.warrantyId,
    issue: claim.issue,
    status: claim.status,
    ticket_number: claim.ticketNumber ?? null,
    opened_at: claim.openedAt,
    resolved_at: claim.resolvedAt ?? null,
    resolution: claim.resolution ?? null,
    updated_at: claim.updatedAt,
  };
}
