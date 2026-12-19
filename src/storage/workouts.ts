import type { Workout } from '@/training/workout';
import type { SQLiteDatabase } from 'expo-sqlite';

export type SavedWorkout = {
  id: number;
  name: string;
  workout: Workout;
};

export type WorkoutRow = {
  id: number;
  name: string;
  items_json: string;
};

export const savedWorkoutFromRow = (row: WorkoutRow): SavedWorkout => ({
  id: row.id,
  name: row.name,
  workout: JSON.parse(row.items_json) as Workout,
});

export async function saveWorkout(db: SQLiteDatabase, name: string, workout: Workout) {
  const result = await db.runAsync(
    'INSERT INTO workouts (name, items_json, created_at) VALUES (?, ?, ?)',
    name,
    JSON.stringify(workout),
    Date.now()
  );
  return result.lastInsertRowId;
}

export async function listWorkouts(db: SQLiteDatabase): Promise<SavedWorkout[]> {
  const rows = await db.getAllAsync<WorkoutRow>(
    'SELECT id, name, items_json FROM workouts ORDER BY created_at DESC'
  );
  return rows.map(savedWorkoutFromRow);
}

export async function deleteWorkout(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM workouts WHERE id = ?', id);
}
