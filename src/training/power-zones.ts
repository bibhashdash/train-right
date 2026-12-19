import type { ZoneScale } from './zones';

export const DEFAULT_FTP = 160;

export const POWER_ZONE_SCALE: ZoneScale = {
  zones: [
    { id: 1, color: '#66ff00', minThresholdFraction: 0 },
    { id: 2, color: '#3e9901', minThresholdFraction: 0.55 },
    { id: 3, color: '#fffb00', minThresholdFraction: 0.75 },
    { id: 4, color: '#ffbb00', minThresholdFraction: 0.9 },
    { id: 5, color: '#ff7300e5', minThresholdFraction: 1.05 },
    { id: 6, color: '#ff1100', minThresholdFraction: 1.2 },
    { id: 7, color: '#000000', minThresholdFraction: 1.5 },
  ],
  topZoneFullFraction: 2,
};
