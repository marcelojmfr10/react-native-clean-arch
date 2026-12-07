import { createContext, use, type PropsWithChildren } from 'react';

import type { Dependencies } from '@/app.composition';

const DependenciesContext = createContext<Dependencies | undefined>(undefined);

// Entrega a las pantallas los casos de uso ya armados en el composition root.
export function DependenciesProvider({
  dependencies,
  children,
}: PropsWithChildren<{ dependencies: Dependencies }>) {
  return <DependenciesContext value={dependencies}>{children}</DependenciesContext>;
}

export function useDependencies(): Dependencies {
  const dependencies = use(DependenciesContext);

  if (!dependencies) throw new Error('useDependencies necesita un DependenciesProvider');

  return dependencies;
}
