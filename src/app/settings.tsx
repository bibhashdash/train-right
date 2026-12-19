import { NumberSettingDialog } from '@/components/numberSettingDialog';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useSettings } from '@/settings/SettingsProvider';
import { FieldGroup, Host, ListItem, Switch, Text } from '@expo/ui';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
type EditableSetting = 'ftp' | 'thresholdHeartRate';

const NUMBER_SETTINGS = {
  ftp: { title: 'FTP', unit: 'W', min: 50, max: 600 },
  thresholdHeartRate: { title: 'Threshold heart rate', unit: 'bpm', min: 80, max: 220 },
} as const;
export default function SettingsScreen() {
  const settings = useSettings();
  const [editing, setEditing] = useState<EditableSetting | null>(null);
  const theme = useTheme()
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText style={{ fontSize: 28 }} type="title">Settings</ThemedText>
        <Host style={{ flex: 1 }}>
          <FieldGroup style={{backgroundColor: theme.background}}>
            <FieldGroup.Section title="History">
              <Switch
                label="Save data on device"
                value={settings.saveDataOnDevice}
                onValueChange={(saveDataOnDevice) => settings.updateSettings({ saveDataOnDevice })}
              />
              <FieldGroup.SectionFooter>
                <Text textStyle={{ fontSize: 12, color: theme.textSecondary }}>
                  {settings.saveDataOnDevice
                    ? 'Train Right is just for you. Your rides and training numbers stay on this phone, never on a server or in the cloud.'
                    : "Nothing is saved. Your FTP and threshold heart rate only last until you close the app. If you don't set them, we'll use 200 W and 180 bpm."}
                </Text>
              </FieldGroup.SectionFooter>
            </FieldGroup.Section>
            <FieldGroup.Section title="Ride">
              <Switch
                label="Keep screen awake"
                value={settings.keepScreenAwake}
                onValueChange={(keepScreenAwake) => settings.updateSettings({ keepScreenAwake })}
              />
            </FieldGroup.Section>
            <FieldGroup.Section title="Athlete">
              <ListItem onPress={() => setEditing('ftp')} trailing={`${settings.ftp} W`}>
                FTP
              </ListItem>
              <ListItem onPress={() => setEditing('thresholdHeartRate')} trailing={`${settings.thresholdHeartRate} bpm`}>
                Threshold heart rate
              </ListItem>
            </FieldGroup.Section>

            <FieldGroup.Section title="Devices">
              <ListItem supportingText="None saved">Heart-rate strap</ListItem>
              <ListItem supportingText="None saved">Trainer</ListItem>
            </FieldGroup.Section>

          </FieldGroup>

          {editing && (
            <NumberSettingDialog
              {...NUMBER_SETTINGS[editing]}
              value={settings[editing]}
              onDismiss={() => setEditing(null)}
              onSave={(value) => {
                settings.updateSettings({ [editing]: value });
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
