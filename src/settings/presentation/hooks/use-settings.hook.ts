import { useMutation, useQuery } from '@tanstack/react-query';

import { Settings, type CreateSettingsData } from '@/settings/domain/entities/settings.entity';
import { formatError } from '@/shared/presentation/formatters/error.formatter';
import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';
import { useToast } from '@/shared/presentation/state/toast.state';

const defaultSettings = Settings.createDefault();

export function useSettings(): Settings {
  const { findSettingsUseCase } = useDependencies();
  const { data = defaultSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => findSettingsUseCase.execute(),
  });

  return data;
}

// Cambia solo los campos recibidos.
export function useUpdateSettings() {
  const { findSettingsUseCase, updateSettingsUseCase } = useDependencies();
  const showToast = useToast((state) => state.show);
  const { mutate } = useMutation({
    // En orden y sobre lo guardado: dos cambios seguidos no se pisan.
    scope: { id: 'settings' },
    mutationFn: async (changes: Partial<CreateSettingsData>) =>
      updateSettingsUseCase.execute({ ...(await findSettingsUseCase.execute()), ...changes }),
    onError: (error) => showToast(formatError(error)),
  });

  return mutate;
}
