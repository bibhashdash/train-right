import { DEFAULT_THRESHOLD_HEART_RATE } from '@/training/heart-rate-zones';
import { DEFAULT_FTP } from '@/training/power-zones';

export type Settings = {
  ftp: number;
  thresholdHeartRate: number;
  keepScreenAwake: boolean;
  saveDataOnDevice: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  ftp: DEFAULT_FTP,
  thresholdHeartRate: DEFAULT_THRESHOLD_HEART_RATE,
  keepScreenAwake: true,
  saveDataOnDevice: false,
};
