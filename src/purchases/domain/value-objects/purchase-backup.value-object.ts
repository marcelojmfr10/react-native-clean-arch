import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { Money } from '@/shared/domain/value-objects/money.value-object';
import type { WarrantyType } from '@/warranties/domain/entities/warranty.entity';

const backupVersion = 1;

// Una compra tal como se escribe en el respaldo. No incluye la foto del recibo.
export interface PurchaseRecord {
  id: string;
  product: string;
  store?: string;
  category: string;
  purchaseDate: IsoDate;
  price?: Money;
  warranties: {
    type: WarrantyType;
    provider: string;
    startDate: IsoDate;
    durationMonths: number;
  }[];
  reminderOffsetsDays: number[];
}

export function toPurchaseRecord(
  { product, store, category, warranties }: Purchase,
  reminderOffsetsDays: number[],
): PurchaseRecord {
  return {
    id: product.id,
    product: product.name,
    store: store?.name,
    category: category.name,
    purchaseDate: product.purchaseDate,
    price: product.purchasePrice,
    warranties: warranties.map(({ type, provider, startDate, durationMonths }) => ({
      type,
      provider,
      startDate,
      durationMonths,
    })),
    reminderOffsetsDays,
  };
}

export function serializeBackup(purchases: PurchaseRecord[], exportedAt: IsoDate): string {
  return JSON.stringify({ version: backupVersion, exportedAt, purchases }, null, 2);
}

// Solo comprueba la forma del archivo; cada compra se valida al restaurarla.
export function parseBackup(content: string): PurchaseRecord[] {
  let backup: { version?: unknown; purchases?: unknown } | null;

  try {
    backup = JSON.parse(content);
  } catch {
    throw new ValidationError('Archivo JSON no válido');
  }

  if (backup?.version !== backupVersion || !Array.isArray(backup.purchases))
    throw new ValidationError('El archivo no es un respaldo de Mis Garantías');

  return backup.purchases;
}
