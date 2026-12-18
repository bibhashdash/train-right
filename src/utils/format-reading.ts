export const formatReading = (value: number | null | undefined, unit?: string) => {
  if (value == null) return '--';
  const rounded = Math.round(value);
  return unit ? `${rounded} ${unit}` : `${rounded}`;
};
