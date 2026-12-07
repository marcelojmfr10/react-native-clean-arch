import { useState } from 'react';

import type { ExtensionType, Purchase } from '@/purchases/domain/entities/purchase.entity';
import { useExtendPurchase } from '@/purchases/presentation/hooks/use-purchase-mutations.hook';
import { addMonths } from '@/shared/domain/value-objects/iso-date.value-object';
import { BottomSheet } from '@/shared/presentation/components/bottom-sheet.component';
import { PrimaryButton } from '@/shared/presentation/components/button.component';
import {
  MonthsPicker,
  SegmentedControl,
  type Option,
} from '@/shared/presentation/components/option-picker.component';
import { Text } from '@/shared/presentation/components/text.component';
import { Field, TextField } from '@/shared/presentation/components/text-field.component';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { useToast } from '@/shared/presentation/state/toast.state';

const typeOptions: Option<ExtensionType>[] = [
  { value: 'store', label: 'Meses extra' },
  { value: 'extended', label: 'Segunda póliza' },
];

const monthOptions = [3, 6, 12, 24].map((value) => ({ value, label: `+${value}` }));

export function ExtendSheet({ purchase, onClose }: { purchase: Purchase; onClose: () => void }) {
  const [type, setType] = useState<ExtensionType>('store');
  const [months, setMonths] = useState(12);
  const [provider, setProvider] = useState('');
  const showToast = useToast((state) => state.show);
  const { mutate: extendPurchase, error, isPending, reset } = useExtendPurchase();

  const submit = () =>
    extendPurchase(
      { productId: purchase.product.id, type, durationMonths: months, provider },
      {
        onSuccess: () => {
          onClose();
          showToast(`Garantía extendida ${months} meses`);
        },
      },
    );

  return (
    <BottomSheet title="Extender garantía" onClose={onClose}>
      <SegmentedControl
        fontSize={14}
        options={typeOptions}
        value={type}
        onChange={(value) => {
          setType(value);
          reset();
        }}
      />
      {type === 'extended' && (
        <TextField
          label="Aseguradora o tienda"
          placeholder="Ej. Garantía Extendida Falabella"
          value={provider}
          onChangeText={(value) => {
            setProvider(value);
            reset();
          }}
        />
      )}
      <Field label="Meses adicionales">
        <MonthsPicker size="large" options={monthOptions} value={months} onChange={setMonths} />
      </Field>
      <Text font="mono" size={13} color="textSecondary">
        Nuevo vencimiento: {formatDate(addMonths(purchase.currentWarranty.endDate, months))}
      </Text>
      {error && (
        <Text accessibilityLiveRegion="polite" size={13} color="danger">
          {formatError(error)}
        </Text>
      )}
      <PrimaryButton
        label="Agregar extensión"
        icon="add"
        disabled={isPending}
        onPress={submit}
        style={{ height: 52 }}
      />
    </BottomSheet>
  );
}
