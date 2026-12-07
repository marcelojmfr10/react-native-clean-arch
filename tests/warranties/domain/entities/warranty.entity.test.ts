import { describe, expect, test } from 'vitest';

import { ValidationError } from '@/shared/domain/errors/domain.errors';
import {
  getWarrantyStatus,
  isWarrantyExpired,
  Warranty,
  type CreateWarrantyData,
  type WarrantyType,
} from '@/warranties/domain/entities/warranty.entity';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';
const PRODUCT_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const dataWithoutProduct: Omit<CreateWarrantyData, 'productId'> = {
  id: ID,
  type: 'manufacturer',
  provider: 'Acme',
  startDate: '2026-01-15',
  durationMonths: 12,
  createdAt: '2026-01-20',
};

const validData: CreateWarrantyData = { ...dataWithoutProduct, productId: PRODUCT_ID };

const optionalTextFields = ['policyNumber', 'coverage', 'contactPhone', 'contactEmail'] as const;

describe('Warranty Entity', () => {
  describe('create', () => {
    test('crea una garantía con todos los datos recibidos', () => {
      const data: CreateWarrantyData = {
        ...validData,
        policyNumber: 'POL-001',
        coverage: 'Defectos de fábrica',
        contactPhone: '+52 55 0000 0000',
        contactEmail: 'soporte@example.com',
        isArchived: true,
        updatedAt: '2026-02-01',
      };

      const warranty = Warranty.create(data);

      expect(warranty).toBeInstanceOf(Warranty);
      expect({ ...warranty }).toEqual({ ...data, endDate: '2027-01-15' });
    });

    test('no está archivada y se actualiza el día de creación por defecto', () => {
      const warranty = Warranty.create(validData);

      expect(warranty.isArchived).toBe(false);
      expect(warranty.updatedAt).toBe('2026-01-20');
    });

    test('normaliza los ids y el proveedor', () => {
      const warranty = Warranty.create({
        ...validData,
        id: ` ${ID.toUpperCase()} `,
        productId: ` ${PRODUCT_ID.toUpperCase()} `,
        provider: '  Acme  ',
      });

      expect(warranty.id).toBe(ID);
      expect(warranty.productId).toBe(PRODUCT_ID);
      expect(warranty.provider).toBe('Acme');
    });

    test.each(optionalTextFields)('quita los espacios sobrantes de %s', (field) => {
      expect(Warranty.create({ ...validData, [field]: '  valor  ' })[field]).toBe('valor');
    });

    test.each(optionalTextFields)('deja %s sin valor cuando llega vacío', (field) => {
      expect(Warranty.create({ ...validData, [field]: '   ' })[field]).toBeUndefined();
    });

    test.each([
      ['2026-01-15', 1, '2026-02-15'],
      ['2026-01-31', 1, '2026-02-28'],
      ['2024-02-29', 12, '2025-02-28'],
      ['2026-01-15', 240, '2046-01-15'],
    ])('si empieza el %s y dura %d meses, vence el %s', (startDate, durationMonths, endDate) => {
      expect(Warranty.create({ ...validData, startDate, durationMonths }).endDate).toBe(endDate);
    });

    test.each([0, 241, 1.5])('rechaza una duración de %d meses', (durationMonths) => {
      expect(() => Warranty.create({ ...validData, durationMonths })).toThrow(
        new ValidationError('El durationMonths debe ser un número entero entre 1 y 240'),
      );
    });

    test.each<WarrantyType>(['manufacturer', 'store', 'extended'])(
      'acepta el tipo de garantía %j',
      (type) => {
        expect(Warranty.create({ ...validData, type }).type).toBe(type);
      },
    );

    test('rechaza un tipo de garantía desconocido', () => {
      expect(() => Warranty.create({ ...validData, type: 'lifetime' as WarrantyType })).toThrow(
        new ValidationError('El tipo de garantía lifetime no es válido'),
      );
    });

    test.each(['', '   '])('rechaza el proveedor vacío %j', (provider) => {
      expect(() => Warranty.create({ ...validData, provider })).toThrow(
        new ValidationError('El proveedor de la garantía es obligatorio'),
      );
    });

    test.each(['id', 'productId'] as const)('rechaza un %s que no es UUID', (field) => {
      expect(() => Warranty.create({ ...validData, [field]: 'abc' })).toThrow(
        new ValidationError(`El ${field} debe ser un UUID válido`),
      );
    });

    test.each(['startDate', 'createdAt', 'updatedAt'] as const)(
      'rechaza una fecha inválida en %s',
      (field) => {
        expect(() => Warranty.create({ ...validData, [field]: '2026-02-30' })).toThrow(
          new ValidationError(`El campo ${field} debe ser una fecha válida con formato YYYY-MM-DD`),
        );
      },
    );

    test('impide modificar sus datos en ejecución', () => {
      const warranty = Warranty.create(validData);

      expect(Reflect.set(warranty, 'endDate', '2099-01-01')).toBe(false);
      expect(warranty.endDate).toBe('2027-01-15');
    });
  });

  describe('createForProduct', () => {
    const product = { id: PRODUCT_ID, purchaseDate: '2026-01-15' };

    test.each(['2026-01-15', '2026-01-16'])(
      'acepta que empiece el %s si la compra fue el 2026-01-15',
      (startDate) => {
        const warranty = Warranty.createForProduct(product, { ...dataWithoutProduct, startDate });

        expect(warranty).toBeInstanceOf(Warranty);
        expect(warranty.productId).toBe(PRODUCT_ID);
        expect(warranty.startDate).toBe(startDate);
      },
    );

    test('rechaza que empiece el día anterior a la compra', () => {
      expect(() =>
        Warranty.createForProduct(product, { ...dataWithoutProduct, startDate: '2026-01-14' }),
      ).toThrow(
        new ValidationError(
          'La garantía no puede empezar antes de la fecha de compra del producto',
        ),
      );
    });

    test('aplica las validaciones de la garantía', () => {
      expect(() =>
        Warranty.createForProduct(product, { ...dataWithoutProduct, provider: ' ' }),
      ).toThrow(new ValidationError('El proveedor de la garantía es obligatorio'));
    });
  });
});

describe('isWarrantyExpired', () => {
  test.each([
    { today: '2026-12-30', expected: false },
    { today: '2026-12-31', expected: false },
    { today: '2027-01-01', expected: true },
  ])('si vence el 2026-12-31, el $today devuelve $expected', ({ today, expected }) => {
    expect(isWarrantyExpired({ endDate: '2026-12-31' }, today)).toBe(expected);
  });
});

describe('getWarrantyStatus', () => {
  const warranty = { endDate: '2026-12-31' };

  test.each([
    ['2026-11-30', 'active'],
    ['2026-12-01', 'expiring'],
    ['2026-12-31', 'expiring'],
    ['2027-01-01', 'expired'],
  ])('con un umbral de 30 días, el %s está %j', (today, expected) => {
    expect(getWarrantyStatus(warranty, today, 30)).toBe(expected);
  });

  test.each([
    ['2026-12-30', 'active'],
    ['2026-12-31', 'expiring'],
  ])('con un umbral de 0 días, el %s está %j', (today, expected) => {
    expect(getWarrantyStatus(warranty, today, 0)).toBe(expected);
  });
});
