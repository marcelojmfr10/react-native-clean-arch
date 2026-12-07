import { usePurchaseDraft } from '@/purchases/presentation/state/purchase-draft.state';
import { useSettings } from '@/settings/presentation/hooks/use-settings.hook';
import { useToday } from '@/shared/presentation/hooks/use-today.hook';

// Empieza una compra nueva con la fecha de hoy y la garantía por defecto.
export function useStartDraft() {
  const start = usePurchaseDraft((state) => state.start);
  const { defaultWarrantyMonths } = useSettings();
  const today = useToday();

  return (photoUri?: string) =>
    start({ purchaseDate: today, warrantyMonths: defaultWarrantyMonths, photoUri });
}
