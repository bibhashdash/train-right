export type TrainingZone = {
  id: number;
  color: string;
  minThresholdFraction: number;
};

export type ZoneScale = {
  zones: readonly TrainingZone[];
  topZoneFullFraction: number;
};

export function zoneFor(
  value: number | null | undefined,
  threshold: number,
  { zones }: ZoneScale
): number {
  if (value == null || value <= 0 || threshold <= 0) return 0;

  const thresholdFraction = value / threshold;
  let zone = 0;
  for (const { id, minThresholdFraction } of zones) {
    if (thresholdFraction > minThresholdFraction) zone = id;
  }
  return zone;
}

export function zoneFillFraction(
  value: number | null | undefined,
  threshold: number,
  zoneId: number,
  { zones, topZoneFullFraction }: ZoneScale
): number {
  const index = zones.findIndex((zone) => zone.id === zoneId);
  if (value == null || threshold <= 0 || index === -1) return 0;

  const lower = zones[index].minThresholdFraction * threshold;
  const upper = (zones[index + 1]?.minThresholdFraction ?? topZoneFullFraction) * threshold;
  return Math.min(Math.max((value - lower) / (upper - lower), 0), 1);
}
