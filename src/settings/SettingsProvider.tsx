import { DEFAULT_THRESHOLD_HEART_RATE } from '@/training/heart-rate-zones';
import { DEFAULT_FTP } from '@/training/power-zones';
import { createContext, use, useState, type ReactNode } from 'react';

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

type SettingsContextValue = Settings & {
  updateSettings: (changes: Partial<Settings>) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const updateSettings = (changes: Partial<Settings>) =>
    setSettings((current) => ({ ...current, ...changes }));

  return <SettingsContext value={{ ...settings, updateSettings }}>{children}</SettingsContext>;
}

export function useSettings() {
  const settings = use(SettingsContext);
  if (!settings) throw new Error('useSettings must be used inside SettingsProvider');
  return settings;
}
