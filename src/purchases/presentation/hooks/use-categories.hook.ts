import { useQuery } from '@tanstack/react-query';

import type { Category } from '@/categories/domain/entities/category.entity';
import { sortCategories } from '@/categories/domain/value-objects/system-categories.value-object';
import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';

const noCategories: Category[] = [];

export function useCategories(): Category[] {
  const { findAllCategoriesUseCase } = useDependencies();
  const { data = noCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => findAllCategoriesUseCase.execute(),
    select: sortCategories,
  });

  return data;
}
