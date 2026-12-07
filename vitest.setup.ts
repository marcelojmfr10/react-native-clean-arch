import { expect } from 'vitest';

// Vitest compara el nombre y el mensaje de los errores, pero no su clase. Sin esto,
// toThrow(new ValidationError('...')) aceptaría un Error genérico con el mismo mensaje.
expect.addEqualityTesters([
  (received: unknown, expected: unknown) =>
    received instanceof Error &&
    expected instanceof Error &&
    received.constructor !== expected.constructor
      ? false
      : undefined,
]);
