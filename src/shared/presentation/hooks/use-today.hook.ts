import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useDependencies } from '@/shared/presentation/providers/dependencies.provider';

// Día actual. Se revisa al volver a la app, que puede haber quedado abierta desde ayer.
export function useToday() {
  const { dateProvider } = useDependencies();
  const [today, setToday] = useState(() => dateProvider.today());

  useEffect(() => {
    const subscription = AppState.addEventListener('change', () => setToday(dateProvider.today()));
    return () => subscription.remove();
  }, [dateProvider]);

  return today;
}
