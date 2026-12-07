import type { Category } from '@/categories/domain/entities/category.entity';
import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import { Icons, type IconName } from '@/shared/presentation/constants/icon.constants';
import type { ThemeColor } from '@/shared/presentation/constants/theme.constants';
import { formatMoney } from '@/shared/presentation/formatters/money.formatter';
import type {
  Warranty,
  WarrantyStatus,
  WarrantyType,
} from '@/warranties/domain/entities/warranty.entity';

export const statusAppearance: Record<
  WarrantyStatus,
  { label: string; icon: IconName; color: ThemeColor; background: ThemeColor }
> = {
  active: { label: 'Vigente', icon: 'active', color: 'accent', background: 'accentSoft' },
  expiring: {
    label: 'Por vencer',
    icon: 'expiring',
    color: 'warning',
    background: 'warningSoft',
  },
  expired: { label: 'Vencida', icon: 'expired', color: 'danger', background: 'dangerSoft' },
};

export const warrantyColors: Record<WarrantyType, ThemeColor> = {
  manufacturer: 'ink',
  store: 'green',
  extended: 'amber',
};

export function getWarrantyLabel({ type, provider }: Warranty): string {
  if (type === 'manufacturer') return 'Garantía de fábrica';

  return type === 'extended' ? `Póliza · ${provider}` : 'Meses extra';
}

const categoryIcons = [
  'technology',
  'appliances',
  'home',
  'tools',
  'sports',
] as const satisfies IconName[];

// La categoría guarda el nombre de un SF Symbol, que solo existe en iOS.
export function getCategoryIcon({ icon }: Pick<Category, 'icon'>): IconName {
  return categoryIcons.find((name) => Icons[name].ios === icon) ?? 'other';
}

export function formatPrice({ product }: Purchase): string {
  return product.purchasePrice ? formatMoney(product.purchasePrice) : 'Sin precio';
}

export function getStoreName({ store }: Purchase): string {
  return store?.name ?? 'Sin tienda';
}

export function formatPurchaseCount(count: number): string {
  return count === 1 ? '1 compra' : `${count} compras`;
}

export function formatDueShort(daysLeft: number): string {
  if (daysLeft < 0) return `hace ${-daysLeft} d`;

  if (daysLeft === 0) return 'hoy';

  return daysLeft <= 60 ? `en ${daysLeft} d` : `en ${Math.round(daysLeft / 30)} m`;
}

export function formatDueLong(daysLeft: number): string {
  if (daysLeft === 0) return 'Vence hoy';

  if (daysLeft === 1) return 'Falta 1 día de cobertura';

  if (daysLeft === -1) return 'Venció hace 1 día';

  return daysLeft < 0 ? `Venció hace ${-daysLeft} días` : `Faltan ${daysLeft} días de cobertura`;
}
