import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, View } from 'react-native';

import { getCategoryIcon } from '@/purchases/presentation/formatters/purchase.formatter';
import { useCategories } from '@/purchases/presentation/hooks/use-categories.hook';
import { useRegisterPurchase } from '@/purchases/presentation/hooks/use-purchase-mutations.hook';
import {
  getDraftErrors,
  usePurchaseDraft,
  type PurchaseDraft,
  type PurchaseDraftErrors,
} from '@/purchases/presentation/state/purchase-draft.state';
import { useSettings } from '@/settings/presentation/hooks/use-settings.hook';
import { addMonths } from '@/shared/domain/value-objects/iso-date.value-object';
import { PrimaryButton, TextButton } from '@/shared/presentation/components/button.component';
import { DateField } from '@/shared/presentation/components/date-field.component';
import { Icon } from '@/shared/presentation/components/icon.component';
import { IconText } from '@/shared/presentation/components/icon-text.component';
import { ChipPicker, MonthsPicker } from '@/shared/presentation/components/option-picker.component';
import { ScrollScreen } from '@/shared/presentation/components/screen.component';
import { FieldError, TextField } from '@/shared/presentation/components/text-field.component';
import { Text } from '@/shared/presentation/components/text.component';
import type { IconName } from '@/shared/presentation/constants/icon.constants';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { hasDecimals, parseMoney } from '@/shared/presentation/formatters/money.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useToday } from '@/shared/presentation/hooks/use-today.hook';
import { useTheme } from '@/shared/presentation/providers/theme.provider';
import { closeAll } from '@/shared/presentation/utils/navigation';

const minMonths = 1;
const maxMonths = 120;
const monthOptions = [6, 12, 24, 36].map((value) => ({ value, label: `${value}m` }));

export function PurchaseFormScreen() {
  const draft = usePurchaseDraft((state) => state.draft);

  // Al recargar la página en web se pierde la compra que se estaba registrando.
  return draft ? <PurchaseForm draft={draft} /> : <Redirect href="/new-purchase" />;
}

function PurchaseForm({ draft }: { draft: PurchaseDraft }) {
  const styles = useStyles();
  const today = useToday();
  const { currency } = useSettings();
  const categories = useCategories();
  const update = usePurchaseDraft((state) => state.update);
  const [errors, setErrors] = useState<PurchaseDraftErrors>({});
  const { mutate: registerPurchase, error, isPending } = useRegisterPurchase();

  const change = (changes: Partial<PurchaseDraft>) => {
    const [field] = Object.keys(changes);

    update(changes);
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const changeMonths = (months: number) =>
    change({ warrantyMonths: Math.min(maxMonths, Math.max(minMonths, months)) });

  const save = () => {
    const { categoryId, price, ...data } = draft;
    const draftErrors = getDraftErrors(draft, today, currency);

    setErrors(draftErrors);

    if (!categoryId || Object.keys(draftErrors).length > 0) return;

    registerPurchase(
      { ...data, categoryId, price: parseMoney(price, currency) },
      {
        onSuccess: ({ purchase }) => {
          router.dismissTo('/');
          router.push({ pathname: '/purchases/[id]', params: { id: purchase.product.id } });
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
      <ScrollScreen gap={16} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TextButton
            label="Cancelar"
            icon="close"
            font="sans"
            size={15}
            color="textSecondary"
            onPress={closeAll}
            style={styles.cancel}
          />
          <Text accessibilityRole="header" font="displaySemiBold" size={17} style={styles.title}>
            Registrar compra
          </Text>
          <View style={styles.spacer} />
        </View>
        {draft.photoUri && (
          <View style={styles.banner}>
            <IconText icon="info" size={13} color="accent">
              Guardaremos la foto del recibo con esta compra. Completa los datos.
            </IconText>
          </View>
        )}
        <TextField
          label="Producto"
          icon="product"
          placeholder="Ej. Hervidor eléctrico"
          value={draft.productName}
          error={errors.productName}
          onChangeText={(productName) => change({ productName })}
        />
        <TextField
          label="Tienda"
          icon="store"
          placeholder="Ej. Falabella"
          value={draft.storeName}
          error={errors.storeName}
          onChangeText={(storeName) => change({ storeName })}
        />
        <DateField
          label="Fecha de compra"
          icon="calendar"
          value={draft.purchaseDate}
          max={today}
          error={errors.purchaseDate}
          onChange={(purchaseDate) => change({ purchaseDate })}
        />
        <TextField
          label="Precio"
          icon="money"
          placeholder="0"
          inputMode={hasDecimals(currency) ? 'decimal' : 'numeric'}
          value={draft.price}
          error={errors.price}
          onChangeText={(price) => change({ price })}
        />
        <View style={styles.group}>
          <Text font="sansMedium" size={13} color="textSecondary">
            Categoría
          </Text>
          <ChipPicker<string | undefined>
            options={categories.map((category) => ({
              value: category.id,
              label: category.name,
              icon: getCategoryIcon(category),
            }))}
            value={draft.categoryId}
            onChange={(categoryId) => change({ categoryId })}
          />
          <FieldError message={errors.categoryId} />
        </View>
        <View style={styles.group}>
          <Text font="sansMedium" size={13} color="textSecondary">
            Meses de garantía
          </Text>
          <View style={styles.stepper}>
            <StepButton
              icon="remove"
              label="Un mes menos"
              onPress={() => changeMonths(draft.warrantyMonths - 1)}
            />
            <Text font="monoMedium" size={22} style={styles.months}>
              {draft.warrantyMonths}{' '}
              <Text font="monoMedium" size={13} color="textMuted">
                {draft.warrantyMonths === 1 ? 'mes' : 'meses'}
              </Text>
            </Text>
            <StepButton
              icon="add"
              label="Un mes más"
              onPress={() => changeMonths(draft.warrantyMonths + 1)}
            />
          </View>
          <MonthsPicker options={monthOptions} value={draft.warrantyMonths} onChange={changeMonths} />
          <Text font="mono" size={12} color="textMuted">
            {draft.purchaseDate
              ? `Cubierta hasta el ${formatDate(addMonths(draft.purchaseDate, draft.warrantyMonths))}`
              : 'Indica la fecha para calcular el vencimiento'}
          </Text>
        </View>
        {error && <FieldError message={formatError(error)} />}
        <PrimaryButton
          label="Guardar compra"
          icon="save"
          disabled={isPending}
          onPress={save}
          style={styles.save}
        />
      </ScrollScreen>
    </KeyboardAvoidingView>
  );
}

interface StepButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
}

function StepButton({ icon, label, onPress }: StepButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}>
      <Icon name={icon} color={colors.text} />
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  cancel: { paddingVertical: 8 },
  title: { flexShrink: 0 },
  // Mide lo mismo que Cancelar para centrar el título y cede su espacio en pantallas angostas.
  spacer: { width: 84, flexShrink: 1 },
  banner: {
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: colors.accentSoft,
  },
  group: { gap: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  months: { flex: 1, textAlign: 'center' },
  step: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  pressed: { opacity: 0.6 },
  save: { marginTop: 6 },
}));
