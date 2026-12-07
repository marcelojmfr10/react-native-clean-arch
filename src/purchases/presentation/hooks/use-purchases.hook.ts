import { useQuery } from '@tanstack/react-query';

import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';

const noPurchases: Purchase[] = [];

export function usePurchases() {
  const { findAllPurchasesUseCase } = useDependencies();
  const { data: purchases = noPurchases, isPending } = useQuery({
    queryKey: ['purchases'],
    queryFn: () => findAllPurchasesUseCase.execute(),
  });

  return { purchases, isPending };
}
