import { NumberSettingDialog } from '@/components/numberSettingDialog';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { DEFAULT_THRESHOLD_HEART_RATE } from '@/training/heart-rate-zones';
import { DEFAULT_FTP } from '@/training/power-zones';
import { FieldGroup, Host, ListItem, Switch } from '@expo/ui';
import { paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
type EditableSetting = 'ftp' | 'thresholdHeartRate';

const NUMBER_SETTINGS = {
  ftp: { title: 'FTP', unit: 'W', min: 50, max: 600 },
  thresholdHeartRate: { title: 'Threshold heart rate', unit: 'bpm', min: 80, max: 220 },
} as const;
export default function SettingsScreen() {
  const [values, setValues] = useState({ ftp: DEFAULT_FTP, thresholdHeartRate: DEFAULT_THRESHOLD_HEART_RATE });
  const [editing, setEditing] = useState<EditableSetting | null>(null);
  const [keepScreenAwake, setKeepScreenAwake] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  // const colorScheme = useColorScheme();
  const theme = useTheme()
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText style={{ fontSize: 28 }} type="title">Settings</ThemedText>
        <Host style={{ flex: 1 }}>
          <FieldGroup style={{backgroundColor: theme.background}}>
            <FieldGroup.Section title="Athlete">
              <ListItem onPress={() => setEditing('ftp')} trailing={`${values.ftp} W`}>
                FTP
              </ListItem>
              <ListItem onPress={() => setEditing('thresholdHeartRate')} trailing={`${values.thresholdHeartRate} bpm`}>
                Threshold heart rate
              </ListItem>
            </FieldGroup.Section>

            <FieldGroup.Section title="Devices">
              <ListItem supportingText="None saved">Heart-rate strap</ListItem>
              <ListItem supportingText="None saved">Trainer</ListItem>
            </FieldGroup.Section>

            <FieldGroup.Section title="Ride">
              <Switch label="Keep screen awake" value={keepScreenAwake} onValueChange={setKeepScreenAwake} />
            </FieldGroup.Section>
          </FieldGroup>

          {editing && (
            <NumberSettingDialog
              {...NUMBER_SETTINGS[editing]}
              value={values[editing]}
              onDismiss={() => setEditing(null)}
              onSave={(value) => {
                setValues((current) => ({ ...current, [editing]: value }));
                setEditing(null);
              }}
            />
          )}
        </Host>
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
    // alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  }
});
