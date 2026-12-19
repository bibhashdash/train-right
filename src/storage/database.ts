import { DEFAULT_THRESHOLD_HEART_RATE } from '@/training/heart-rate-zones';
import { DEFAULT_FTP } from '@/training/power-zones';
import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'train-right.db';

export const MIGRATIONS: readonly string[] = [
  `
  CREATE TABLE settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    keep_screen_awake INTEGER NOT NULL DEFAULT 1,
    save_data_on_device INTEGER NOT NULL DEFAULT 0
  );
  INSERT INTO settings (id) VALUES (1);

  CREATE TABLE profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    ftp_watts INTEGER NOT NULL,
    threshold_heart_rate INTEGER NOT NULL
  );
  INSERT INTO profile (id, ftp_watts, threshold_heart_rate)
    VALUES (1, ${DEFAULT_FTP}, ${DEFAULT_THRESHOLD_HEART_RATE});

  CREATE TABLE rides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at INTEGER NOT NULL,
    duration_ms INTEGER NOT NULL,
    avg_power REAL,
    avg_heart_rate REAL
  );
  `,
  `
  ALTER TABLE rides ADD COLUMN workout_name TEXT;

  CREATE TABLE workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    items_json TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  `,
];

export const pendingMigrations = (currentVersion: number) => MIGRATIONS.slice(currentVersion);

export async function migrateDatabase(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const pending = pendingMigrations(result?.user_version ?? 0);
  if (pending.length === 0) return;

  await db.execAsync("PRAGMA journal_mode = 'wal'");
  await db.withTransactionAsync(async () => {
    for (const migration of pending) {
      await db.execAsync(migration);
    }
    await db.execAsync(`PRAGMA user_version = ${MIGRATIONS.length}`);
  });
}
