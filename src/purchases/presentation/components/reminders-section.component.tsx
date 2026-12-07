import { View } from 'react-native';

import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import {
  useScheduledReminders,
  useToggleReminder,
} from '@/purchases/presentation/hooks/use-reminders.hook';
import {
  getReminderFireAt,
  reminderOffsetOptions,
} from '@/reminders/domain/entities/reminder.entity';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { Card } from '@/shared/presentation/components/card.component';
import { SwitchRow } from '@/shared/presentation/components/switch-row.component';
import { Overline } from '@/shared/presentation/components/text.component';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { useToast } from '@/shared/presentation/state/toast.state';

export function RemindersSection({ purchase, today }: { purchase: Purchase; today: IsoDate }) {
  const warranty = purchase.currentWarranty;
  const reminders = useScheduledReminders();
  const { mutate: toggleReminder, isPending } = useToggleReminder();
  const showToast = useToast((state) => state.show);

  return (
    <View style={{ gap: 10 }}>
      <Overline>Avisos antes del vencimiento</Overline>
      <Card>
        {reminderOffsetOptions.map((offsetDays, index) => {
          const fireAt = getReminderFireAt(warranty, offsetDays);
          const isPast = fireAt < today;
          const reminder = reminders.find(
            (other) => other.warrantyId === warranty.id && other.offsetDays === offsetDays,
          );
          const activeDetail = reminder ? `Programado para el ${formatDate(fireAt)}` : 'Desactivado';

          return (
            <SwitchRow
              key={offsetDays}
              icon="reminder"
              isMonoDetail
              isLast={index === reminderOffsetOptions.length - 1}
              label={`${offsetDays} días antes`}
              detail={isPast ? `Fecha pasada · ${formatDate(fireAt)}` : activeDetail}
              value={!isPast && reminder !== undefined}
              onPress={() => {
                if (isPast) showToast('Esa fecha ya pasó');
                else if (!isPending) toggleReminder({ reminder, warrantyId: warranty.id, offsetDays });
              }}
            />
          );
        })}
      </Card>
    </View>
  );
}
