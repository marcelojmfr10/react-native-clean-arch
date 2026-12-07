import { SymbolView } from 'expo-symbols';

import { Icons, type IconName } from '@/shared/presentation/constants/icon.constants';

interface IconProps {
  name: IconName;
  color: string;
  size?: number;
}

// Es decorativo: el nombre accesible lo pone el control que lo contiene. En iOS la vista es nativa y
// no entiende aria-hidden.
export function Icon({ name, color, size = 20 }: IconProps) {
  return (
    <SymbolView
      aria-hidden
      accessibilityElementsHidden
      name={Icons[name]}
      size={size}
      tintColor={color}
    />
  );
}
