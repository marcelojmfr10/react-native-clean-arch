import { ValidationError } from '@/shared/domain/errors/domain.errors';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function normalizedId(id: string): string {
  return id.trim().toLowerCase();
}

// Devuelve el id normalizado o lanza ValidationError si no es un UUID.
export function parseEntityId(id: string, field = 'id'): string {
  const cleanId = normalizedId(id);

  if (!uuidPattern.test(cleanId)) throw new ValidationError(`El ${field} debe ser un UUID válido`);

  return cleanId;
}
