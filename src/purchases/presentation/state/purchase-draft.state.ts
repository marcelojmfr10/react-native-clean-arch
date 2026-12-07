import { create } from 'zustand';

import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { CurrencyCode } from '@/shared/domain/value-objects/money.value-object';
import { parseMoney } from '@/shared/presentation/formatters/money.formatter';

export interface PurchaseDraft {
  productName: string;
  storeName: string;
  purchaseDate: IsoDate;
  // Tal como lo escribe el usuario.
  price: string;
  categoryId?: string;
  warrantyMonths: number;
  // Foto del recibo, todavía sin guardar.
  photoUri?: string;
}

interface PurchaseDraftState {
  draft?: PurchaseDraft;
  start: (data: Pick<PurchaseDraft, 'purchaseDate' | 'warrantyMonths' | 'photoUri'>) => void;
  update: (changes: Partial<PurchaseDraft>) => void;
}

// Compra que se está registrando. Pasa de la cámara al formulario.
export const usePurchaseDraft = create<PurchaseDraftState>((set) => ({
  draft: undefined,
  start: (data) => set({ draft: { productName: '', storeName: '', price: '', ...data } }),
  update: (changes) => set(({ draft }) => (draft ? { draft: { ...draft, ...changes } } : {})),
}));

export type PurchaseDraftErrors = Partial<Record<keyof PurchaseDraft, string>>;

// Señala todos los campos por corregir a la vez. Las reglas que cuentan son las del dominio, que se
// comprueban de nuevo al guardar.
export function getDraftErrors(
  { productName, storeName, purchaseDate, price, categoryId }: PurchaseDraft,
  today: IsoDate,
  currency: CurrencyCode,
): PurchaseDraftErrors {
  const errors: PurchaseDraftErrors = {};

  if (productName.trim().length < 2) errors.productName = 'Escribe el nombre del producto';

  if (!storeName.trim()) errors.storeName = 'Indica la tienda';

  if (!purchaseDate) errors.purchaseDate = 'Fecha inválida';
  else if (purchaseDate > today) errors.purchaseDate = 'La fecha no puede ser futura';

  if (parseMoney(price, currency).amountCents <= 0) errors.price = 'El precio debe ser mayor a 0';

  if (!categoryId) errors.categoryId = 'Elige una categoría';

  return errors;
}
