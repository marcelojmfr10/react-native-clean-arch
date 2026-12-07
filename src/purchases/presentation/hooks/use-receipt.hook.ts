import { useMutation, useQuery } from '@tanstack/react-query';
import { launchImageLibraryAsync } from 'expo-image-picker';

import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';
import { useToast } from '@/shared/presentation/state/toast.state';

// Suficiente para leer un recibo sin ocupar varios megas por foto.
export const photoQuality = 0.6;

// null si la compra no tiene recibo.
export function useReceipt(productId: string) {
  const { findReceiptUseCase } = useDependencies();

  return useQuery({
    queryKey: ['receipts', productId],
    queryFn: async () => (await findReceiptUseCase.execute(productId)) ?? null,
  }).data;
}

export function useAttachReceipt() {
  const { attachReceiptUseCase } = useDependencies();
  const showToast = useToast((state) => state.show);

  return useMutation({
    mutationFn: (input: { productId: string; photoUri: string }) =>
      attachReceiptUseCase.execute(input),
    onSuccess: () => showToast('Recibo adjuntado'),
    onError: (error) => showToast(formatError(error)),
  });
}

// Abre el selector de fotos del sistema, que no necesita permiso para ver toda la galería.
export async function pickPhoto(): Promise<string | undefined> {
  const { assets } = await launchImageLibraryAsync({ mediaTypes: 'images', quality: photoQuality });

  return assets?.[0]?.uri;
}
