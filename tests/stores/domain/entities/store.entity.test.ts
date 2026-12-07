import { describe, expect, test } from 'vitest';

import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { Store, type CreateStoreData } from '@/stores/domain/entities/store.entity';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';

const validData: CreateStoreData = {
  id: ID,
  name: 'Tienda Central',
  createdAt: '2026-01-15',
};

const optionalTextFields = ['website', 'phone', 'email', 'address'] as const;

describe('Store Entity', () => {
  test('crea una tienda con todos los datos recibidos', () => {
    const data: CreateStoreData = {
      ...validData,
      website: 'https://example.com',
      phone: '+52 55 0000 0000',
      email: 'contacto@example.com',
      address: 'Calle 1, Centro',
    };

    const store = Store.create(data);

    expect(store).toBeInstanceOf(Store);
    expect({ ...store }).toEqual(data);
  });

  test('crea una tienda solo con los datos obligatorios', () => {
    expect({ ...Store.create(validData) }).toEqual(validData);
  });

  test('normaliza el id y el nombre', () => {
    const store = Store.create({
      ...validData,
      id: ` ${ID.toUpperCase()} `,
      name: '  Tienda Central  ',
    });

    expect(store.id).toBe(ID);
    expect(store.name).toBe('Tienda Central');
  });

  test.each(optionalTextFields)('quita los espacios sobrantes de %s', (field) => {
    expect(Store.create({ ...validData, [field]: '  valor  ' })[field]).toBe('valor');
  });

  test.each(optionalTextFields)('deja %s sin valor cuando llega vacío', (field) => {
    expect(Store.create({ ...validData, [field]: '   ' })[field]).toBeUndefined();
  });

  test.each(['', '   '])('rechaza el nombre vacío %j', (name) => {
    expect(() => Store.create({ ...validData, name })).toThrow(
      new ValidationError('El nombre de la tienda es obligatorio'),
    );
  });

  test('rechaza un id que no es UUID', () => {
    expect(() => Store.create({ ...validData, id: 'abc' })).toThrow(
      new ValidationError('El id debe ser un UUID válido'),
    );
  });

  test('rechaza una fecha de creación inválida', () => {
    expect(() => Store.create({ ...validData, createdAt: '2026-02-30' })).toThrow(
      new ValidationError('El campo createdAt debe ser una fecha válida con formato YYYY-MM-DD'),
    );
  });

  test('impide modificar sus datos en ejecución', () => {
    const store = Store.create(validData);

    expect(Reflect.set(store, 'name', 'Otra tienda')).toBe(false);
    expect(store.name).toBe('Tienda Central');
  });
});
