import { describe, expect, test } from 'vitest';

import { Claim } from '@/claims/domain/entities/claim.entity';
import { toClaim, toClaimRow, type ClaimRow } from '@/claims/infrastructure/mappers/claim.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  CLAIM_ID,
  WARRANTY_ID,
  createClaim,
} from '../../../shared/infrastructure/sqlite/test-entities';

const row: ClaimRow = {
  id: CLAIM_ID,
  warranty_id: WARRANTY_ID,
  issue: 'No enciende',
  status: 'resolved',
  ticket_number: 'T-1',
  opened_at: '2026-03-01',
  resolved_at: '2026-03-10',
  resolution: 'Reemplazo',
  updated_at: '2026-03-11',
};

describe('Claim Mapper', () => {
  test('convierte la fila en la entidad', () => {
    const claim = toClaim(row);

    expect(claim).toBeInstanceOf(Claim);
    expect(claim).toEqual(
      createClaim({
        status: 'resolved',
        ticketNumber: 'T-1',
        resolvedAt: '2026-03-10',
        resolution: 'Reemplazo',
        updatedAt: '2026-03-11',
      }),
    );
  });

  test('convierte la entidad en la fila', () => {
    expect(
      toClaimRow(
        createClaim({
          status: 'resolved',
          ticketNumber: 'T-1',
          resolvedAt: '2026-03-10',
          resolution: 'Reemplazo',
          updatedAt: '2026-03-11',
        }),
      ),
    ).toEqual(row);
  });

  test('convierte en ambos sentidos solo con los datos obligatorios', () => {
    const minimalRow: ClaimRow = {
      ...row,
      status: 'open',
      ticket_number: null,
      resolved_at: null,
      resolution: null,
      updated_at: '2026-03-01',
    };

    expect(toClaim(minimalRow)).toEqual(createClaim());
    expect(toClaimRow(createClaim())).toEqual(minimalRow);
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toClaim({ ...row, resolved_at: null })).toThrow(
      new ValidationError('Un reclamo resuelto o rechazado debe tener fecha de resolución'),
    );
  });
});
