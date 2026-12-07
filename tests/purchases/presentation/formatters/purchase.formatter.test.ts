import { expect, test } from 'vitest';

import { systemCategories } from '@/categories/domain/value-objects/system-categories.value-object';
import { formatClaimDocument } from '@/purchases/presentation/formatters/claim-document.formatter';
import {
  formatDueLong,
  formatDueShort,
  getCategoryIcon,
} from '@/purchases/presentation/formatters/purchase.formatter';

import { createTestPurchase } from '../../test-purchases';

test.each([
  [-169, 'hace 169 d', 'Venció hace 169 días'],
  [-1, 'hace 1 d', 'Venció hace 1 día'],
  [0, 'hoy', 'Vence hoy'],
  [1, 'en 1 d', 'Falta 1 día de cobertura'],
  [60, 'en 60 d', 'Faltan 60 días de cobertura'],
  [61, 'en 2 m', 'Faltan 61 días de cobertura'],
])('con %i días restantes muestra "%s" y "%s"', (daysLeft, short, long) => {
  expect(formatDueShort(daysLeft)).toBe(short);
  expect(formatDueLong(daysLeft)).toBe(long);
});

test('cada categoría del sistema tiene su propio icono', () => {
  expect(systemCategories.map(getCategoryIcon)).toEqual([
    'technology',
    'appliances',
    'home',
    'tools',
    'sports',
    'other',
  ]);
});

test('una categoría con un icono desconocido usa el de Otros', () => {
  expect(getCategoryIcon({ icon: 'gift' })).toBe('other');
});

test('el documento de reclamo no interpreta como HTML lo que escribió el usuario', () => {
  const html = formatClaimDocument({
    purchase: createTestPurchase({ number: 1, name: '<script>TV</script>' }),
    statusLabel: 'Vigente',
    today: '2026-02-01',
  });

  expect(html).not.toContain('<script>');
  expect(html).toContain('&#60;script&#62;TV');
});
