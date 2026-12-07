import { Store } from '@/stores/domain/entities/store.entity';

// Fila de la tabla stores. Es un type y no una interface para poder pasarla a upsertRow.
export type StoreRow = {
  id: string;
  name: string;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
};

export function toStore(row: StoreRow): Store {
  return Store.create({
    id: row.id,
    name: row.name,
    website: row.website ?? undefined,
    phone: row.phone ?? undefined,
    email: row.email ?? undefined,
    address: row.address ?? undefined,
    createdAt: row.created_at,
  });
}

export function toStoreRow(store: Store): StoreRow {
  return {
    id: store.id,
    name: store.name,
    website: store.website ?? null,
    phone: store.phone ?? null,
    email: store.email ?? null,
    address: store.address ?? null,
    created_at: store.createdAt,
  };
}
