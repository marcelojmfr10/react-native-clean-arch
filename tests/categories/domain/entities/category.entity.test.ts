import { describe, expect, test } from 'vitest';

import { Category, type CreateCategoryData } from '@/categories/domain/entities/category.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';

const validData: CreateCategoryData = {
  id: ID,
  name: 'Electrónica',
  icon: 'desktopcomputer',
  color: '#1A2B3C',
  defaultWarrantyMonths: 12,
  createdAt: '2026-01-15',
};

describe('Category Entity', () => {
  test('crea una categoría con los datos recibidos', () => {
    const category = Category.create({ ...validData, isSystem: true });

    expect(category).toBeInstanceOf(Category);
    expect({ ...category }).toEqual({ ...validData, isSystem: true });
  });

  test('normaliza el id y los textos', () => {
    const category = Category.create({
      ...validData,
      id: ` ${ID.toUpperCase()} `,
      name: '  Electrónica  ',
      icon: '  desktopcomputer  ',
      color: '  #1A2B3C  ',
    });

    expect(category.id).toBe(ID);
    expect(category.name).toBe('Electrónica');
    expect(category.icon).toBe('desktopcomputer');
    expect(category.color).toBe('#1A2B3C');
  });

  test('no es de sistema por defecto', () => {
    expect(Category.create(validData).isSystem).toBe(false);
  });

  test.each(['', '   '])('rechaza el nombre vacío %j', (name) => {
    expect(() => Category.create({ ...validData, name })).toThrow(
      new ValidationError('El nombre de la categoría es obligatorio'),
    );
  });

  test.each(['', '   '])('rechaza el icono vacío %j', (icon) => {
    expect(() => Category.create({ ...validData, icon })).toThrow(
      new ValidationError('El icono de la categoría es obligatorio'),
    );
  });

  test.each(['#fff', '#FFF', '#1a2b3c', '#1A2B3C'])('acepta el color %j', (color) => {
    expect(Category.create({ ...validData, color }).color).toBe(color);
  });

  test.each(['', 'red', '1A2B3C', '#12', '#1234', '#12345', '#1234567', '#GGGGGG'])(
    'rechaza el color %j',
    (color) => {
      expect(() => Category.create({ ...validData, color })).toThrow(
        new ValidationError('El color debe ser hexadecimal, por ejemplo #1A2B3C'),
      );
    },
  );

  test.each([1, 240])('acepta una garantía sugerida de %d meses', (defaultWarrantyMonths) => {
    expect(Category.create({ ...validData, defaultWarrantyMonths }).defaultWarrantyMonths).toBe(
      defaultWarrantyMonths,
    );
  });

  test.each([0, 241, 1.5])(
    'rechaza una garantía sugerida de %d meses',
    (defaultWarrantyMonths) => {
      expect(() => Category.create({ ...validData, defaultWarrantyMonths })).toThrow(
        new ValidationError('El defaultWarrantyMonths debe ser un número entero entre 1 y 240'),
      );
    },
  );

  test('rechaza un id que no es UUID', () => {
    expect(() => Category.create({ ...validData, id: 'abc' })).toThrow(
      new ValidationError('El id debe ser un UUID válido'),
    );
  });

  test('rechaza una fecha de creación inválida', () => {
    expect(() => Category.create({ ...validData, createdAt: '2026-02-30' })).toThrow(
      new ValidationError('El campo createdAt debe ser una fecha válida con formato YYYY-MM-DD'),
    );
  });

  test('impide modificar sus datos en ejecución', () => {
    const category = Category.create(validData);

    expect(Reflect.set(category, 'name', 'Hogar')).toBe(false);
    expect(category.name).toBe('Electrónica');
  });
});
