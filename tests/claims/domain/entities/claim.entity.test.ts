import { describe, expect, test } from 'vitest';

import {
  Claim,
  type ClaimStatus,
  type CreateClaimData,
} from '@/claims/domain/entities/claim.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';
const WARRANTY_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const validData: CreateClaimData = {
  id: ID,
  warrantyId: WARRANTY_ID,
  issue: 'La pantalla no enciende',
  openedAt: '2026-03-10',
};

describe('Claim Entity', () => {
  describe('create', () => {
    test('crea un reclamo con los datos recibidos', () => {
      const data: CreateClaimData = {
        ...validData,
        status: 'resolved',
        ticketNumber: 'TCK-001',
        resolvedAt: '2026-03-20',
        resolution: 'Se reemplazó la pantalla',
        updatedAt: '2026-03-21',
      };

      const claim = Claim.create(data);

      expect(claim).toBeInstanceOf(Claim);
      expect({ ...claim }).toEqual(data);
    });

    test('queda abierto y actualizado el día de apertura por defecto', () => {
      const claim = Claim.create(validData);

      expect(claim.status).toBe('open');
      expect(claim.updatedAt).toBe('2026-03-10');
      expect(claim.resolvedAt).toBeUndefined();
    });

    test('normaliza los ids y los textos', () => {
      const claim = Claim.create({
        ...validData,
        id: ` ${ID.toUpperCase()} `,
        warrantyId: ` ${WARRANTY_ID.toUpperCase()} `,
        issue: '  La pantalla no enciende  ',
        ticketNumber: '  TCK-001  ',
        resolution: '  Reemplazo  ',
      });

      expect(claim.id).toBe(ID);
      expect(claim.warrantyId).toBe(WARRANTY_ID);
      expect(claim.issue).toBe('La pantalla no enciende');
      expect(claim.ticketNumber).toBe('TCK-001');
      expect(claim.resolution).toBe('Reemplazo');
    });

    test.each(['ticketNumber', 'resolution'] as const)(
      'deja %s sin valor cuando llega vacío',
      (field) => {
        expect(Claim.create({ ...validData, [field]: '   ' })[field]).toBeUndefined();
      },
    );

    test.each(['', '   '])('rechaza la descripción vacía %j', (issue) => {
      expect(() => Claim.create({ ...validData, issue })).toThrow(
        new ValidationError('La descripción del problema es obligatoria'),
      );
    });

    test.each<ClaimStatus>(['open', 'in_progress'])(
      'acepta el status %j sin fecha de resolución',
      (status) => {
        expect(Claim.create({ ...validData, status }).status).toBe(status);
      },
    );

    test.each<ClaimStatus>(['resolved', 'rejected'])(
      'acepta el status %j con fecha de resolución',
      (status) => {
        const claim = Claim.create({ ...validData, status, resolvedAt: '2026-03-20' });

        expect(claim.status).toBe(status);
        expect(claim.resolvedAt).toBe('2026-03-20');
      },
    );

    test.each<ClaimStatus>(['resolved', 'rejected'])(
      'rechaza el status %j sin fecha de resolución',
      (status) => {
        expect(() => Claim.create({ ...validData, status })).toThrow(
          new ValidationError('Un reclamo resuelto o rechazado debe tener fecha de resolución'),
        );
      },
    );

    test('rechaza un status desconocido', () => {
      expect(() => Claim.create({ ...validData, status: 'closed' as ClaimStatus })).toThrow(
        new ValidationError('El status closed no es válido'),
      );
    });

    test.each(['id', 'warrantyId'] as const)('rechaza un %s que no es UUID', (field) => {
      expect(() => Claim.create({ ...validData, [field]: 'abc' })).toThrow(
        new ValidationError(`El ${field} debe ser un UUID válido`),
      );
    });

    test.each(['openedAt', 'resolvedAt', 'updatedAt'] as const)(
      'rechaza una fecha inválida en %s',
      (field) => {
        expect(() => Claim.create({ ...validData, [field]: '2026-02-30' })).toThrow(
          new ValidationError(`El campo ${field} debe ser una fecha válida con formato YYYY-MM-DD`),
        );
      },
    );

    test('impide modificar sus datos en ejecución', () => {
      const claim = Claim.create(validData);

      expect(Reflect.set(claim, 'status', 'resolved')).toBe(false);
      expect(claim.status).toBe('open');
    });
  });

  describe('open', () => {
    const warranty = { id: WARRANTY_ID, endDate: '2026-12-31' };
    const input = {
      id: ID,
      issue: 'La pantalla no enciende',
      ticketNumber: 'TCK-001',
      openedAt: '2026-03-10',
    };

    test('abre un reclamo sobre la garantía recibida', () => {
      const claim = Claim.open(warranty, input);

      expect(claim).toBeInstanceOf(Claim);
      expect({ ...claim }).toEqual({
        ...input,
        warrantyId: WARRANTY_ID,
        status: 'open',
        updatedAt: '2026-03-10',
      });
    });

    test('permite abrirlo el último día de cobertura', () => {
      expect(Claim.open(warranty, { ...input, openedAt: '2026-12-31' }).openedAt).toBe(
        '2026-12-31',
      );
    });

    test('rechaza abrirlo el día siguiente al vencimiento', () => {
      expect(() => Claim.open(warranty, { ...input, openedAt: '2027-01-01' })).toThrow(
        new ValidationError('No se puede abrir un reclamo sobre una garantía vencida'),
      );
    });

    test('aplica las validaciones del reclamo', () => {
      expect(() => Claim.open(warranty, { ...input, issue: ' ' })).toThrow(
        new ValidationError('La descripción del problema es obligatoria'),
      );
    });
  });
});
