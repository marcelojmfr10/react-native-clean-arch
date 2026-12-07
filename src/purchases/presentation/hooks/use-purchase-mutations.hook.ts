import { useMutation } from '@tanstack/react-query';

import type { RegisterPurchaseInput } from '@/purchases/application/use-cases/register-purchase.use-case';
import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import {
  formatClaimDocument,
  getClaimFileName,
} from '@/purchases/presentation/formatters/claim-document.formatter';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';
import { useToast } from '@/shared/presentation/state/toast.state';

// La compra ya está guardada cuando se adjunta el recibo: si la foto falla, no se pierde.
export function useRegisterPurchase() {
  const { registerPurchaseUseCase, attachReceiptUseCase } = useDependencies();
  const showToast = useToast((state) => state.show);

  return useMutation({
    mutationFn: async ({
      photoUri,
      ...input
    }: RegisterPurchaseInput & { photoUri?: string }) => {
      const result = await registerPurchaseUseCase.execute(input);
      const productId = result.purchase.product.id;
      const receiptSaved =
        !photoUri ||
        (await attachReceiptUseCase.execute({ productId, photoUri }).then(
          () => true,
          () => false,
        ));

      return { ...result, receiptSaved };
    },
    onSuccess: ({ purchase, receiptSaved, remindersScheduled }) => {
      if (!receiptSaved) showToast('Compra guardada, pero no se pudo guardar el recibo');
      else if (!remindersScheduled)
        showToast('Compra guardada sin avisos: activa las notificaciones de la app');
      else showToast(`Compra guardada · vence el ${formatDate(purchase.currentWarranty.endDate)}`);
    },
  });
}

export function useExtendPurchase() {
  const { extendPurchaseUseCase } = useDependencies();

  return useMutation({ mutationFn: extendPurchaseUseCase.execute.bind(extendPurchaseUseCase) });
}

export function useDeletePurchase() {
  const { deleteProductUseCase } = useDependencies();
  const showToast = useToast((state) => state.show);

  return useMutation({
    mutationFn: (productId: string) => deleteProductUseCase.execute(productId),
    onSuccess: () => showToast('Compra eliminada'),
    onError: (error) => showToast(formatError(error)),
  });
}

export function useShareClaimDocument() {
  const { dateProvider, shareClaimDocumentUseCase } = useDependencies();

  return useMutation({
    mutationFn: ({ purchase, statusLabel }: { purchase: Purchase; statusLabel: string }) =>
      shareClaimDocumentUseCase.execute({
        productId: purchase.product.id,
        fileName: getClaimFileName(purchase),
        render: (receiptDataUrl) =>
          formatClaimDocument({
            purchase,
            statusLabel,
            today: dateProvider.today(),
            receiptDataUrl,
          }),
      }),
  });
}
