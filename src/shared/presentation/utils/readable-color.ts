// Contraste mínimo de WCAG para iconos y otros elementos gráficos.
const minContrast = 3;
const mixStep = 0.05;

type Channels = readonly number[];

// Acepta #RGB, #RRGGBB y rgba(...). La transparencia no se tiene en cuenta.
function parseColor(color: string): Channels {
  if (!color.startsWith('#')) return (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

  const hex = color.length === 4 ? color.replace(/[^#]/g, '$&$&') : color;

  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

function getLuminance(channels: Channels): number {
  const [red, green, blue] = channels.map((channel) => {
    const value = channel / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function getChannelsContrast(a: Channels, b: Channels): number {
  const [darker, lighter] = [getLuminance(a), getLuminance(b)].sort((x, y) => x - y);

  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrast(color: string, background: string): number {
  return getChannelsContrast(parseColor(color), parseColor(background));
}

// Devuelve el mismo color si ya se distingue del fondo. Si no, lo acerca a negro o a blanco, lo que
// más contraste con el fondo, solo hasta que se distinga.
export function getReadableColor(color: string, background: string): string {
  if (getContrast(color, background) >= minContrast) return color;

  const channels = parseColor(color);
  const backgroundChannels = parseColor(background);
  const [black, white] = [0, 255].map((value) => [value, value, value]);
  const target =
    getChannelsContrast(black, backgroundChannels) > getChannelsContrast(white, backgroundChannels)
      ? black
      : white;
  let mixed = channels;

  for (let amount = mixStep; getChannelsContrast(mixed, backgroundChannels) < minContrast; amount += mixStep)
    mixed = channels.map((channel, index) =>
      Math.round(channel + (target[index] - channel) * Math.min(amount, 1)),
    );

  return `rgba(${mixed.join(', ')}, 1)`;
}
