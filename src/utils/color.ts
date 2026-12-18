const DARK_TEXT = '#000000';
const LIGHT_TEXT = '#ffffff';

function hexToRgb(hex: string): [number, number, number] {
  const digits = hex.replace('#', '');
  const fullDigits =
    digits.length <= 4 ? [...digits.slice(0, 3)].map((digit) => digit + digit).join('') : digits;
  return [0, 2, 4].map((start) => parseInt(fullDigits.slice(start, start + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function readableTextColor(backgroundHex: string): string {
  const luminance = relativeLuminance(backgroundHex);
  const contrastWithDark = (luminance + 0.05) / 0.05;
  const contrastWithLight = 1.05 / (luminance + 0.05);
  return contrastWithDark >= contrastWithLight ? DARK_TEXT : LIGHT_TEXT;
}
