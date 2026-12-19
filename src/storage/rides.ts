import type { SQLiteDatabase } from 'expo-sqlite';

export type Ride = {
  id: number;
  startedAt: number;
  durationMs: number;
  averagePower: number | null;
  averageHeartRate: number | null;
};

export type NewRide = Omit<Ride, 'id'>;

export type RideRow = {
  id: number;
  started_at: number;
  duration_ms: number;
  avg_power: number | null;
  avg_heart_rate: number | null;
};

export const rideFromRow = (row: RideRow): Ride => ({
  id: row.id,
  startedAt: row.started_at,
  durationMs: row.duration_ms,
  averagePower: row.avg_power,
  averageHeartRate: row.avg_heart_rate,
});

export async function saveRide(db: SQLiteDatabase, ride: NewRide) {
  const result = await db.runAsync(
    'INSERT INTO rides (started_at, duration_ms, avg_power, avg_heart_rate) VALUES (?, ?, ?, ?)',
    ride.startedAt,
    Math.round(ride.durationMs),
    ride.averagePower,
    ride.averageHeartRate
  );
  return result.lastInsertRowId;
}

export async function listRides(db: SQLiteDatabase): Promise<Ride[]> {
  const rows = await db.getAllAsync<RideRow>(
    'SELECT id, started_at, duration_ms, avg_power, avg_heart_rate FROM rides ORDER BY started_at DESC'
  );
  return rows.map(rideFromRow);
}
