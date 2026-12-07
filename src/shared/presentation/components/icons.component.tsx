import Svg, { Circle, Path } from 'react-native-svg';

interface IconProps {
  color: string;
}

export function SearchIcon({ color }: IconProps) {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
      <Circle cx={7} cy={7} r={5.2} stroke={color} strokeWidth={1.6} />
      <Path d="M11 11l3.5 3.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function BackIcon({ color }: IconProps) {
  return (
    <Svg width={9} height={14} viewBox="0 0 9 14" fill="none">
      <Path
        d="M7.5 1.5L2 7l5.5 5.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SummaryIcon({ color }: IconProps) {
  return (
    <Svg width={15} height={15} viewBox="0 0 15 15" fill="none">
      <Circle cx={7.5} cy={7.5} r={5} stroke={color} strokeWidth={1} />
      <Path d="M7.5 2.5a5 5 0 0 0 0 10z" fill={color} />
    </Svg>
  );
}

export function PurchasesIcon({ color }: IconProps) {
  return (
    <Svg width={15} height={15} viewBox="0 0 15 15" fill="none">
      <Path d="M4 5.5h7M4 8h7M4 10.5h7" stroke={color} strokeWidth={1.1} />
    </Svg>
  );
}

export function SettingsIcon({ color }: IconProps) {
  return (
    <Svg width={15} height={15} viewBox="0 0 15 15" fill="none">
      <Circle cx={7.5} cy={7.5} r={4.3} stroke={color} strokeWidth={1.1} />
      <Circle cx={7.5} cy={7.5} r={1.2} fill={color} />
      <Path
        d="M7.5 1.4v1.8M7.5 11.8v1.8M1.4 7.5h1.8M11.8 7.5h1.8M3.2 3.2l1.3 1.3M10.5 10.5l1.3 1.3M11.8 3.2l-1.3 1.3M4.5 10.5l-1.3 1.3"
        stroke={color}
        strokeWidth={1.3}
      />
    </Svg>
  );
}
