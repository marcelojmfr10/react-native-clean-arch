import { Product } from '@/products/domain/entities/product.entity';
import type { CurrencyCode, Money } from '@/shared/domain/value-objects/money.value-object';

// Fila de la tabla products. Es un type y no una interface para poder pasarla a upsertRow.
export type ProductRow = {
  id: string;
  name: string;
  brand: string | null;
  model: string | null;
  serial_number: string | null;
  category_id: string;
  store_id: string | null;
  purchase_date: string;
  purchase_price_cents: number | null;
  purchase_price_currency: CurrencyCode | null;
  image_uri: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

function toPurchasePrice(row: ProductRow): Money | undefined {
  if (row.purchase_price_cents === null || row.purchase_price_currency === null) return undefined;

  return { amountCents: row.purchase_price_cents, currency: row.purchase_price_currency };
}

export function toProduct(row: ProductRow): Product {
  return Product.create({
    id: row.id,
    name: row.name,
    brand: row.brand ?? undefined,
    model: row.model ?? undefined,
    serialNumber: row.serial_number ?? undefined,
    categoryId: row.category_id,
    storeId: row.store_id ?? undefined,
    purchaseDate: row.purchase_date,
    purchasePrice: toPurchasePrice(row),
    imageUri: row.image_uri ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

export function toProductRow(product: Product): ProductRow {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand ?? null,
    model: product.model ?? null,
    serial_number: product.serialNumber ?? null,
    category_id: product.categoryId,
    store_id: product.storeId ?? null,
    purchase_date: product.purchaseDate,
    purchase_price_cents: product.purchasePrice?.amountCents ?? null,
    purchase_price_currency: product.purchasePrice?.currency ?? null,
    image_uri: product.imageUri ?? null,
    notes: product.notes ?? null,
    created_at: product.createdAt,
    updated_at: product.updatedAt,
  };
}
