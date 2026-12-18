export const DEFAULT_FTP = 160;

export type PowerZone = {
  id: number;
  title: string;
  color: string;
  minFtpFraction: number;
};

export const POWER_ZONES: readonly PowerZone[] = [
  { id: 1, title: 'Zone 1', color: '#66ff00', minFtpFraction: 0 },
  { id: 2, title: 'Zone 2', color: '#3e9901', minFtpFraction: 0.55 },
  { id: 3, title: 'Zone 3', color: '#fffb00', minFtpFraction: 0.75 },
  { id: 4, title: 'Zone 4', color: '#ffbb00', minFtpFraction: 0.9 },
  { id: 5, title: 'Zone 5', color: '#ff7300e5', minFtpFraction: 1.05 },
  { id: 6, title: 'Zone 6', color: '#ff1100', minFtpFraction: 1.2 },
  { id: 7, title: 'Zone 7', color: '#000000', minFtpFraction: 1.5 },
];

export function powerZoneFor(power: number | null | undefined, ftp: number): number {
  if (power == null || power <= 0 || ftp <= 0) return 0;

  const ftpFraction = power / ftp;
  let zone = 0;
  for (const { id, minFtpFraction } of POWER_ZONES) {
    if (ftpFraction > minFtpFraction) zone = id;
  }
  return zone;
}

const TOP_ZONE_FULL_FTP_FRACTION = 2;

export function zoneFillFraction(
  power: number | null | undefined,
  ftp: number,
  zoneId: number
): number {
  const index = POWER_ZONES.findIndex((zone) => zone.id === zoneId);
  if (power == null || ftp <= 0 || index === -1) return 0;

  const lower = POWER_ZONES[index].minFtpFraction * ftp;
  const upper =
    (POWER_ZONES[index + 1]?.minFtpFraction ?? TOP_ZONE_FULL_FTP_FRACTION) * ftp;
  return Math.min(Math.max((power - lower) / (upper - lower), 0), 1);
}
