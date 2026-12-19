import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useSettings } from '@/settings/SettingsProvider';
import { listRides, type Ride } from '@/storage/rides';
import { formatDuration } from '@/training/stopwatch';
import { formatReading } from '@/utils/format-reading';
import { FieldGroup, Host, ListItem } from '@expo/ui';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const formatRideDate = (startedAt: number) =>
  new Date(startedAt).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

const describeRide = (ride: Ride) =>
  [
    formatDuration(ride.durationMs),
    formatReading(ride.averagePower, 'W'),
    formatReading(ride.averageHeartRate, 'bpm'),
  ].join(' · ');

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { saveDataOnDevice } = useSettings();
  const [rides, setRides] = useState<Ride[]>([]);

  useFocusEffect(
    useCallback(() => {
      listRides(db)
        .then(setRides)
        .catch((error) => console.warn('Could not load rides', error));
    }, [db])
  );

  const emptyMessage = saveDataOnDevice
    ? 'Your rides will show here after you save one.'
    : 'Saving is off. Turn on "Save data on device" in Settings to keep your rides here.';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText style={{ fontSize: 28 }} type="title">History</ThemedText>
        {rides.length === 0 ? (
          <ThemedText themeColor="textSecondary">{emptyMessage}</ThemedText>
        ) : (
          <Host style={{ flex: 1 }}>
            <FieldGroup style={{ backgroundColor: theme.background }}>
              <FieldGroup.Section>
                {rides.map((ride) => (
                  <ListItem key={ride.id} supportingText={describeRide(ride)}>
                    {formatRideDate(ride.startedAt)}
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
