import type { Category, CreateCategoryData } from '@/categories/domain/entities/category.entity';

// Categorías con las que empieza la app, en el orden en que se muestran. Los ids son fijos para
// reconocerlas en cada inicio.
export const systemCategories: readonly Omit<CreateCategoryData, 'isSystem' | 'createdAt'>[] = [
  { name: 'Tecnología', icon: 'laptopcomputer', color: '#22694C' },
  { name: 'Electrodomésticos', icon: 'refrigerator', color: '#4A473F' },
  { name: 'Hogar', icon: 'sofa', color: '#8A5208' },
  { name: 'Herramientas', icon: 'hammer', color: '#9A3523' },
  { name: 'Deportes', icon: 'bicycle', color: '#7FBF9B' },
  { name: 'Otros', icon: 'shippingbox', color: '#6E6A60' },
].map((category, index) => ({
  ...category,
  id: `c0000000-0000-4000-a000-00000000000${index + 1}`,
  defaultWarrantyMonths: 12,
}));

// Las del sistema van primero, en su orden; las demás conservan el que traen.
export function sortCategories(categories: readonly Category[]): Category[] {
  const position = ({ id }: Category) => {
    const index = systemCategories.findIndex((category) => category.id === id);
    return index === -1 ? systemCategories.length : index;
  };

  return [...categories].sort((a, b) => position(a) - position(b));
}
