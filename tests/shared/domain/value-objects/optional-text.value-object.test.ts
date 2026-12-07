import { describe, expect, test } from 'vitest';

import { normalizedOptionalText } from '@/shared/domain/value-objects/optional-text.value-object';

describe('normalizedOptionalText', () => {
  test('quita los espacios de los extremos y conserva los internos', () => {
    expect(normalizedOptionalText('  dos palabras  ')).toBe('dos palabras');
  });

  test.each([undefined, '', '   '])('devuelve undefined cuando recibe %j', (text) => {
    expect(normalizedOptionalText(text)).toBeUndefined();
  });
});
