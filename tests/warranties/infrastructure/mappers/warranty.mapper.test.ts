import { describe, expect, test } from 'vitest';

import { Warranty } from '@/warranties/domain/entities/warranty.entity';
import {
  toWarranty,
  toWarrantyRow,
  type WarrantyRow,
} from '@/warranties/infrastructure/mappers/warranty.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  PRODUCT_ID,
  WARRANTY_ID,
  createWarranty,
} from '../../../shared/infrastructure/sqlite/test-entities';

const row: WarrantyRow = {
  id: WARRANTY_ID,
  product_id: PRODUCT_ID,
  type: 'manufacturer',
  provider: 'Acme',
  start_date: '2026-01-10',
  duration_months: 12,
  policy_number: 'P-1',
  coverage: 'Piezas',
  contact_phone: '555',
  contact_email: 'a@acme.mx',
  is_archived: 1,
  created_at: '2026-01-15',
  updated_at: '2026-01-20',
};

describe('Warranty Mapper', () => {
  test('convierte la fila en la entidad', () => {
    const warranty = toWarranty(row);

    expect(warranty).toBeInstanceOf(Warranty);
    expect(warranty).toEqual(
      createWarranty({
        policyNumber: 'P-1',
        coverage: 'Piezas',
        contactPhone: '555',
        contactEmail: 'a@acme.mx',
        isArchived: true,
        updatedAt: '2026-01-20',
      }),
    );
  });

  test('convierte la entidad en la fila', () => {
    expect(
      toWarrantyRow(
        createWarranty({
          policyNumber: 'P-1',
          coverage: 'Piezas',
          contactPhone: '555',
          contactEmail: 'a@acme.mx',
          isArchived: true,
          updatedAt: '2026-01-20',
        }),
      ),
    ).toEqual(row);
  });

  test('convierte en ambos sentidos solo con los datos obligatorios', () => {
    const minimalRow: WarrantyRow = {
      ...row,
      policy_number: null,
      coverage: null,
      contact_phone: null,
      contact_email: null,
      is_archived: 0,
      updated_at: '2026-01-15',
    };

    expect(toWarranty(minimalRow)).toEqual(createWarranty());
    expect(toWarrantyRow(createWarranty())).toEqual(minimalRow);
  });

  test('vuelve a calcular el vencimiento, que no se guarda', () => {
    expect(toWarranty(row).endDate).toBe('2027-01-10');
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toWarranty({ ...row, duration_months: 0 })).toThrow(
      new ValidationError('El durationMonths debe ser un número entero entre 1 y 240'),
    );
  });
});
