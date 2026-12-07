import { create } from 'zustand';

import type { PurchaseFilters } from '@/purchases/domain/value-objects/purchase-filters.value-object';

interface PurchaseFiltersState {
  filters: PurchaseFilters;
  update: (changes: Partial<PurchaseFilters>) => void;
  clear: () => void;
}

const noFilters: PurchaseFilters = { text: '' };

// Se conservan al cambiar de pestaña o abrir una compra.
export const usePurchaseFilters = create<PurchaseFiltersState>((set) => ({
  filters: noFilters,
  update: (changes) => set(({ filters }) => ({ filters: { ...filters, ...changes } })),
  clear: () => set({ filters: noFilters }),
}));
