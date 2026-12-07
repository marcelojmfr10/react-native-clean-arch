import { useMutation, useQuery } from '@tanstack/react-query';

import type { Reminder } from '@/reminders/domain/entities/reminder.entity';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';
import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';
import { useToast } from '@/shared/presentation/state/toast.state';

const noReminders: Reminder[] = [];

export function useScheduledReminders(): Reminder[] {
  const { findRemindersByStatusUseCase } = useDependencies();
  const { data = noReminders } = useQuery({
    queryKey: ['reminders', 'scheduled'],
    queryFn: () => findRemindersByStatusUseCase.execute('scheduled'),
  });

  return data;
}

interface ToggleReminderInput {
  // El aviso activo; sin él, se programa uno nuevo.
  reminder?: Reminder;
  warrantyId: string;
  offsetDays: number;
}

export function useToggleReminder() {
  const { cancelReminderUseCase, scheduleReminderUseCase } = useDependencies();
  const showToast = useToast((state) => state.show);

  return useMutation({
    mutationFn: ({ reminder, ...input }: ToggleReminderInput) =>
      reminder
        ? cancelReminderUseCase.execute(reminder.id)
        : scheduleReminderUseCase.execute(input),
    onSuccess: ({ status, fireAt }) =>
      showToast(
        status === 'cancelled' ? 'Aviso cancelado' : `Aviso programado · ${formatDate(fireAt)}`,
      ),
    onError: (error) => showToast(formatError(error)),
  });
}
