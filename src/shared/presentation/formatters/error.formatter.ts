import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '@/shared/domain/errors/domain.errors';

// Los errores de dominio ya traen un mensaje para el usuario; los demás son fallos técnicos.
export function formatError(error: unknown): string {
  return error instanceof ValidationError ||
    error instanceof ConflictError ||
    error instanceof NotFoundError
    ? error.message
    : 'Algo salió mal. Inténtalo de nuevo.';
}
