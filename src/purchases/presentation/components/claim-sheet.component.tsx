import { Image } from 'expo-image';
import { View } from 'react-native';

import { getPurchaseStatus, type Purchase } from '@/purchases/domain/entities/purchase.entity';
import {
  getClaimFileName,
  getClaimRows,
} from '@/purchases/presentation/formatters/claim-document.formatter';
import { statusAppearance } from '@/purchases/presentation/formatters/purchase.formatter';
import { useShareClaimDocument } from '@/purchases/presentation/hooks/use-purchase-mutations.hook';
import { useReceipt } from '@/purchases/presentation/hooks/use-receipt.hook';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { BottomSheet } from '@/shared/presentation/components/bottom-sheet.component';
import { PrimaryButton } from '@/shared/presentation/components/button.component';
import { Text } from '@/shared/presentation/components/text.component';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { createThemedStyles } from '@/shared/presentation/hooks/use-themed-styles.hook';
import { useToast } from '@/shared/presentation/state/toast.state';

interface ClaimSheetProps {
  purchase: Purchase;
  today: IsoDate;
  thresholdDays: number;
  onClose: () => void;
}

// Vista previa del documento que se comparte en PDF.
export function ClaimSheet({ purchase, today, thresholdDays, onClose }: ClaimSheetProps) {
  const styles = useStyles();
  const receipt = useReceipt(purchase.product.id);
  const showToast = useToast((state) => state.show);
  const { mutate: shareDocument, error, isPending } = useShareClaimDocument();
  const statusLabel = statusAppearance[getPurchaseStatus(purchase, today, thresholdDays)].label;

  const share = () =>
    shareDocument(
      { purchase, statusLabel },
      {
        onSuccess: () => {
          onClose();
          showToast(`${getClaimFileName(purchase)} listo`);
        },
      },
    );

  return (
    <BottomSheet title="Documento de reclamo" onClose={onClose}>
      <View style={styles.page}>
        <View style={styles.header}>
          <Text font="display" size={15}>
            Solicitud de garantía
          </Text>
          <Text font="mono" size={9}>
            {formatDate(today)}
          </Text>
        </View>
        <View style={styles.rows}>
          {getClaimRows(purchase, statusLabel).map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text font="mono" size={10.5} color="textMuted" style={styles.label}>
                {label}
              </Text>
              <Text font="mono" size={10.5} style={styles.value}>
                {value}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.attachment}>
          {receipt && <Image source={receipt.uri} contentFit="cover" style={styles.photo} />}
          <Text font="mono" size={9} color="textMuted">
            {receipt ? `Anexo: ${receipt.fileName}` : 'Sin recibo adjunto'}
          </Text>
        </View>
      </View>
      {error && (
        <Text accessibilityLiveRegion="polite" size={13} color="danger">
          {formatError(error)}
        </Text>
      )}
      <PrimaryButton
        label="Compartir PDF"
        icon="share"
        disabled={isPending}
        onPress={share}
        style={{ height: 52 }}
      />
    </BottomSheet>
  );
}

const useStyles = createThemedStyles((colors) => ({
  page: {
    gap: 12,
    paddingVertical: 20,
    paddingHorizontal: 18,
    borderRadius: 6,
    backgroundColor: colors.paper,
    boxShadow: '0 4px 18px rgba(27, 26, 23, 0.12)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: colors.text,
  },
  rows: { gap: 5 },
  row: { flexDirection: 'row', gap: 14 },
  label: { width: 92 },
  value: { flex: 1 },
  attachment: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.paperLine,
  },
  photo: { width: 54, height: 72 },
}));
