import type { Category } from '@/categories/domain/entities/category.entity';
import type { Product } from '@/products/domain/entities/product.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { daysBetween, type IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { Store } from '@/stores/domain/entities/store.entity';
import {
  Warranty,
  getWarrantyStatus,
  type WarrantyStatus,
} from '@/warranties/domain/entities/warranty.entity';

const maxExtensionMonths = 60;

// store: meses extra que da la tienda. extended: segunda póliza contratada.
export type ExtensionType = 'store' | 'extended';

export interface CreatePurchaseData {
  product: Product;
  category: Category;
  store?: Store;
  warranties: readonly Warranty[];
}

export interface ExtendPurchaseData {
  id: string;
  type: ExtensionType;
  durationMonths: number;
  // Aseguradora o tienda; solo se usa en la segunda póliza.
  provider?: string;
  createdAt: IsoDate;
}

// Un producto con su categoría, su tienda y sus garantías encadenadas: cada una empieza donde
// termina la anterior.
export class Purchase {
  readonly product: Product;
  readonly category: Category;
  readonly store?: Store;
  // De la que vence primero a la que vence última.
  readonly warranties: readonly Warranty[];
  // La última en vencer: decide el estado de la compra y sus avisos.
  readonly currentWarranty: Warranty;

  private constructor(purchase: CreatePurchaseData & { currentWarranty: Warranty }) {
    this.product = purchase.product;
    this.category = purchase.category;
    this.store = purchase.store;
    this.warranties = Object.freeze([...purchase.warranties]);
    this.currentWarranty = purchase.currentWarranty;

    Object.freeze(this);
  }

  static create({ product, category, store, warranties }: CreatePurchaseData): Purchase {
    const sorted = [...warranties].sort((a, b) => daysBetween(b.endDate, a.endDate));
    const currentWarranty = sorted.at(-1);

    if (!currentWarranty) throw new ValidationError('La compra debe tener una garantía');

    if (sorted.some(({ productId }) => productId !== product.id))
      throw new ValidationError('Todas las garantías deben ser del producto comprado');

    if (product.categoryId !== category.id || product.storeId !== store?.id)
      throw new ValidationError('La categoría y la tienda deben ser las del producto comprado');

    return new Purchase({ product, category, store, warranties: sorted, currentWarranty });
  }

  // Devuelve la compra con una garantía más, que empieza cuando termina la actual.
  extend({ id, type, durationMonths, provider = '', createdAt }: ExtendPurchaseData): Purchase {
    if (
      !Number.isInteger(durationMonths) ||
      durationMonths < 1 ||
      durationMonths > maxExtensionMonths
    )
      throw new ValidationError(`La extensión debe ser de 1 a ${maxExtensionMonths} meses`);

    if (type === 'extended' && !provider.trim())
      throw new ValidationError('Indica la aseguradora o tienda');

    if (type === 'extended' && this.warranties.some((warranty) => warranty.type === 'extended'))
      throw new ValidationError('Solo se permite una segunda póliza por compra');

    const extension = Warranty.createForProduct(this.product, {
      id,
      type,
      provider: type === 'extended' ? provider : (this.store?.name ?? 'Tienda'),
      startDate: this.currentWarranty.endDate,
      durationMonths,
      createdAt,
    });

    return Purchase.create({ ...this, warranties: [...this.warranties, extension] });
  }
}

// Días hasta el vencimiento; negativo si ya venció.
export function getDaysLeft(purchase: Purchase, today: IsoDate): number {
  return daysBetween(today, purchase.currentWarranty.endDate);
}

// thresholdDays viene de Settings.expiringThresholdDays.
export function getPurchaseStatus(
  purchase: Purchase,
  today: IsoDate,
  thresholdDays: number,
): WarrantyStatus {
  return getWarrantyStatus(purchase.currentWarranty, today, thresholdDays);
}

// Parte de la cobertura total que ya pasó, entre 0 y 1.
export function getCoverageProgress(purchase: Purchase, today: IsoDate): number {
  const { startDate } = purchase.warranties[0];
  const totalDays = daysBetween(startDate, purchase.currentWarranty.endDate);

  return Math.min(1, Math.max(0, daysBetween(startDate, today) / totalDays));
}
