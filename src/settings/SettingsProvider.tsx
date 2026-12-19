import { loadSettings, saveSettings } from '@/storage/settings';
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, use, useState, type ReactNode } from 'react';

import type { Settings } from './defaults';

export { DEFAULT_SETTINGS, type Settings } from './defaults';

type SettingsContextValue = Settings & {
  updateSettings: (changes: Partial<Settings>) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [settings, setSettings] = useState(() => loadSettings(db));

  const updateSettings = (changes: Partial<Settings>) => {
    const next = { ...settings, ...changes };
    setSettings(next);
    saveSettings(db, next).catch((error) => console.warn('Could not save settings', error));
  };

  return <SettingsContext value={{ ...settings, updateSettings }}>{children}</SettingsContext>;
}

export function useSettings() {
  const settings = use(SettingsContext);
  if (!settings) throw new Error('useSettings must be used inside SettingsProvider');
  return settings;
}
