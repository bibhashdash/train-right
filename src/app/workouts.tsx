import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useSettings } from '@/settings/SettingsProvider';
import { listWorkouts, type SavedWorkout } from '@/storage/workouts';
import { useWorkout } from '@/workouts/WorkoutProvider';
import { formatDuration } from '@/training/stopwatch';
import { outlineWorkout, workoutHasOpenSteps, workoutTimedDurationMs, type Workout } from '@/training/workout';
import { FieldGroup, Host, ListItem } from '@expo/ui';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const formatWorkoutLength = (workout: Workout) =>
  `${formatDuration(workoutTimedDurationMs(workout))}${workoutHasOpenSteps(workout) ? '+' : ''}`;

export default function WorkoutsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { saveDataOnDevice } = useSettings();
  const [workouts, setWorkouts] = useState<SavedWorkout[]>([]);
  const { setWorkout, setIsSheetOpen, isRideActive } = useWorkout();

  const loadWorkout = (saved: SavedWorkout) => {
    setWorkout(saved.workout);
    setIsSheetOpen(true);
    router.navigate('/');
  };

  useFocusEffect(
    useCallback(() => {
      listWorkouts(db)
        .then(setWorkouts)
        .catch((error) => console.warn('Could not load workouts', error));
    }, [db])
  );

  const emptyMessage = saveDataOnDevice
    ? 'Workouts you save from Set Workout will show here.'
    : 'Saving is off. Turn on "Save data on device" in Settings to keep your workouts here.';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText style={{ fontSize: 28 }} type="title">Workouts</ThemedText>
        {workouts.length === 0 ? (
          <ThemedText themeColor="textSecondary">{emptyMessage}</ThemedText>
        ) : (
          <Host style={{ flex: 1 }}>
            <FieldGroup style={{ backgroundColor: theme.background }}>
              <FieldGroup.Section>
                {workouts.map((saved) => (
                  <ListItem
                    key={saved.id}
                    onPress={isRideActive ? undefined : () => loadWorkout(saved)}
                    supportingText={outlineWorkout(saved.workout)}
                    trailing={formatWorkoutLength(saved.workout)}>
                    {saved.name}
                  </ListItem>
                ))}
              </FieldGroup.Section>
            </FieldGroup>
          </Host>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
});
