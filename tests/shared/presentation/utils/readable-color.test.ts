import { describe, expect, test } from 'vitest';

import { systemCategories } from '@/categories/domain/value-objects/system-categories.value-object';
import { Colors } from '@/shared/presentation/constants/theme.constants';
import { getContrast, getReadableColor } from '@/shared/presentation/utils/readable-color';

describe('getContrast', () => {
  test('va de 1, con colores iguales, a 21, entre blanco y negro', () => {
    expect(getContrast('#22694C', '#22694C')).toBe(1);
    expect(getContrast('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(getContrast('#FFFFFF', '#000000')).toBeCloseTo(21);
  });

  test('lee igual un color en #RGB, #RRGGBB y rgba(...)', () => {
    const expected = getContrast('#FFAA00', '#000000');

    expect(getContrast('#FA0', '#000')).toBe(expected);
    expect(getContrast('rgba(255, 170, 0, 1)', 'rgba(0, 0, 0, 1)')).toBe(expected);
  });
});

describe('getReadableColor', () => {
  test('no cambia un color que ya se distingue del fondo', () => {
    expect(getReadableColor('#22694C', '#ECE7DC')).toBe('#22694C');
  });

  test('oscurece el color sobre un fondo claro y lo aclara sobre uno oscuro', () => {
    expect(getReadableColor('#FFFFFF', '#FFFFFF')).toMatch(/^rgba\((\d+), \1, \1, 1\)$/);
    expect(getContrast(getReadableColor('#FFFFFF', '#FFFFFF'), '#000000')).toBeLessThan(21);
    expect(getContrast(getReadableColor('#000000', '#000000'), '#000000')).toBeGreaterThanOrEqual(3);
  });

  test.each(['#000000', '#777777', '#FFFFFF', '#FF0000', '#00F'])(
    'alcanza el contraste mínimo aunque el color sea igual al fondo %s',
    (color) => {
      expect(getContrast(getReadableColor(color, color), color)).toBeGreaterThanOrEqual(3);
    },
  );

  test.each(
    (['light', 'dark'] as const).flatMap((scheme) =>
      systemCategories.map(({ name, color }) => [name, scheme, color] as const),
    ),
  )('%s se distingue de su recuadro en el tema %s', (_name, scheme, color) => {
    const { tile } = Colors[scheme];

    expect(getContrast(getReadableColor(color, tile), tile)).toBeGreaterThanOrEqual(3);
  });
});
