import {
  getDaysLeft,
  getPurchaseStatus,
  type Purchase,
} from '@/purchases/domain/entities/purchase.entity';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { WarrantyStatus } from '@/warranties/domain/entities/warranty.entity';

// Un filtro sin valor no descarta ninguna compra.
export interface PurchaseFilters {
  // Busca en el nombre del producto y de la tienda.
  text: string;
  categoryId?: string;
  storeId?: string;
  status?: WarrantyStatus;
}

export function filterPurchases(
  purchases: readonly Purchase[],
  { text, categoryId, storeId, status }: PurchaseFilters,
  today: IsoDate,
  thresholdDays: number,
): Purchase[] {
  const cleanText = text.trim().toLowerCase();

  return purchases.filter(
    (purchase) =>
      `${purchase.product.name} ${purchase.store?.name ?? ''}`.toLowerCase().includes(cleanText) &&
      (!categoryId || purchase.category.id === categoryId) &&
      (!storeId || purchase.store?.id === storeId) &&
      (!status || getPurchaseStatus(purchase, today, thresholdDays) === status),
  );
}

// Primero las que cubren, de la que vence antes a la que vence después; al final, las vencidas.
export function sortByDueDate(purchases: readonly Purchase[], today: IsoDate): Purchase[] {
  return [...purchases].sort((a, b) => {
    const daysA = getDaysLeft(a, today);
    const daysB = getDaysLeft(b, today);

    return Number(daysA < 0) - Number(daysB < 0) || daysA - daysB;
  });
}
