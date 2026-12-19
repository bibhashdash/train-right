import { DEFAULT_SETTINGS, type Settings } from '@/settings/defaults';
import type { SQLiteDatabase } from 'expo-sqlite';

export type SettingsRow = {
  keep_screen_awake: number;
  save_data_on_device: number;
};

export type ProfileRow = {
  ftp_watts: number;
  threshold_heart_rate: number;
};

export function settingsFromRows(settingsRow: SettingsRow | null, profileRow: ProfileRow | null): Settings {
  if (!settingsRow) return DEFAULT_SETTINGS;
  const saveDataOnDevice = settingsRow.save_data_on_device === 1;
  return {
    keepScreenAwake: settingsRow.keep_screen_awake === 1,
    saveDataOnDevice,
    ftp: saveDataOnDevice && profileRow ? profileRow.ftp_watts : DEFAULT_SETTINGS.ftp,
    thresholdHeartRate:
      saveDataOnDevice && profileRow ? profileRow.threshold_heart_rate : DEFAULT_SETTINGS.thresholdHeartRate,
  };
}

export function loadSettings(db: SQLiteDatabase): Settings {
  const settingsRow = db.getFirstSync<SettingsRow>(
    'SELECT keep_screen_awake, save_data_on_device FROM settings WHERE id = 1'
  );
  const profileRow = db.getFirstSync<ProfileRow>(
    'SELECT ftp_watts, threshold_heart_rate FROM profile WHERE id = 1'
  );
  return settingsFromRows(settingsRow, profileRow);
}

export async function saveSettings(db: SQLiteDatabase, settings: Settings) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE settings SET keep_screen_awake = ?, save_data_on_device = ? WHERE id = 1',
      settings.keepScreenAwake ? 1 : 0,
      settings.saveDataOnDevice ? 1 : 0
    );
    if (settings.saveDataOnDevice) {
      await db.runAsync(
        'UPDATE profile SET ftp_watts = ?, threshold_heart_rate = ? WHERE id = 1',
        settings.ftp,
        settings.thresholdHeartRate
      );
    }
  });
}
