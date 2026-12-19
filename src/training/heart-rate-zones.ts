import type { ZoneScale } from './zones';

export const DEFAULT_THRESHOLD_HEART_RATE = 180;

export const HEART_RATE_ZONE_SCALE: ZoneScale = {
  zones: [
    { id: 1, color: '#9e9e9e', minThresholdFraction: 0 },
    { id: 2, color: '#2196f3', minThresholdFraction: 0.68 },
    { id: 3, color: '#4caf50', minThresholdFraction: 0.83 },
    { id: 4, color: '#ff9800', minThresholdFraction: 0.94 },
    { id: 5, color: '#f44336', minThresholdFraction: 1.05 },
  ],
  topZoneFullFraction: 1.15,
};
