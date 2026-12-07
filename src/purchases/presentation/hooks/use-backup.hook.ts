import { useMutation } from '@tanstack/react-query';

import { createSamplePurchases } from '@/purchases/domain/value-objects/sample-purchases.value-object';
import { formatPurchaseCount } from '@/purchases/presentation/formatters/purchase.formatter';
import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';
import { useToast } from '@/shared/presentation/state/toast.state';

export function useBackup() {
  const { createBackupUseCase, dateProvider, pickBackupUseCase, restorePurchasesUseCase } =
    useDependencies();
  const showToast = useToast((state) => state.show);
  const onError = (error: Error) => showToast(formatError(error));

  const createBackup = useMutation({
    mutationFn: () => createBackupUseCase.execute(),
    onSuccess: (count) => showToast(`Respaldo exportado · ${formatPurchaseCount(count)}`),
    onError,
  });

  const restoreBackup = useMutation({
    mutationFn: async () => {
      const records = await pickBackupUseCase.execute();

      return (
        records && {
          restored: await restorePurchasesUseCase.execute(records),
          total: records.length,
        }
      );
    },
    onSuccess: (result) => {
      if (result) showToast(`Importadas ${result.restored} de ${result.total} compras`);
    },
    onError,
  });

  const loadSamples = useMutation({
    mutationFn: () =>
      restorePurchasesUseCase.execute(createSamplePurchases(dateProvider.today())),
    onSuccess: () => showToast('Datos de ejemplo restaurados'),
    onError,
  });

  return { createBackup, restoreBackup, loadSamples };
}
