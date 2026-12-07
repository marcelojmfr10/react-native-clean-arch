import { Category } from '@/categories/domain/entities/category.entity';

// Fila de la tabla categories. Es un type y no una interface para poder pasarla a upsertRow.
export type CategoryRow = {
  id: string;
  name: string;
  icon: string;
  color: string;
  default_warranty_months: number;
  is_system: number;
  created_at: string;
};

export function toCategory(row: CategoryRow): Category {
  return Category.create({
    id: row.id,
    name: row.name,
    icon: row.icon,
    color: row.color,
    defaultWarrantyMonths: row.default_warranty_months,
    isSystem: row.is_system === 1,
    createdAt: row.created_at,
  });
}

export function toCategoryRow(category: Category): CategoryRow {
  return {
    id: category.id,
    name: category.name,
    icon: category.icon,
    color: category.color,
    default_warranty_months: category.defaultWarrantyMonths,
    is_system: category.isSystem ? 1 : 0,
    created_at: category.createdAt,
  };
}
