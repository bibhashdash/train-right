import { DeviceScanner } from '@/components/deviceScanner';
import { HeartRateReading } from '@/components/heartRateReadings';
import { RideControls } from '@/components/rideControls';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TrainerReading } from '@/components/trainerReading';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { StepTarget } from '@/training/workout';
import { formatReading } from '@/utils/format-reading';
import useBLE, { type DiscoveredSensor, type SensorKind } from '@/hooks/useBLE';
import { useSettings } from '@/settings/SettingsProvider';
import { Button, CircularProgressIndicator, Column, ElevatedCard, Host, RNHostView, Row, Shape, Text } from '@expo/ui/jetpack-compose';
import { fillMaxSize, fillMaxWidth, paddingAll, size, weight } from '@expo/ui/jetpack-compose/modifiers';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type SensorCardProps = {
  title: string;
  icon: SymbolViewProps['name'];
  reading: string;
  kind: SensorKind;
  isConnecting: DiscoveredSensor | null;
  isConnected: DiscoveredSensor | null;
  onConnect: () => void;
  onDisconnect: () => void;
};

const CONNECTED_COLOR = '#89f442';
const DISCONNECTED_COLOR = '#e53935';

function SensorCard({ title, icon, kind, reading, isConnecting, isConnected, onConnect, onDisconnect }: SensorCardProps) {
  const theme = useTheme();
  const connected = isConnected?.kind === kind;
  const name = connected
    ? isConnected.device.name || isConnected.device.localName || 'Unknown device'
    : 'Not connected';

  return (
    <ElevatedCard modifiers={[weight(1)]}>
      <Column
        modifiers={[fillMaxWidth(), paddingAll(12)]}
        horizontalAlignment='center'
        verticalArrangement={{
          spacedBy: 6
        }}>
        <RNHostView matchContents>
          <SymbolView name={icon} size={28} tintColor={theme.text} accessibilityLabel={title} />
        </RNHostView>
        {
          isConnecting?.kind === kind
            ? <CircularProgressIndicator strokeWidth={2} modifiers={[size(20, 20)]} />
            : <Row horizontalArrangement={{ spacedBy: 6 }}
              verticalAlignment="center">
              <Shape.Circle
                radius={1}
                color={connected ? CONNECTED_COLOR : DISCONNECTED_COLOR}
                modifiers={[size(10, 10)]}
              />
              <Text>{name}</Text></Row>
        }
        {/* <ThemedText type="smallBold">{reading}</ThemedText> */}
        <Button enabled={!isConnecting} onClick={connected ? onDisconnect : onConnect}>
          <Text>{connected ? 'Disconnect' : 'Scan for device'}</Text>
        </Button>
      </Column>

    </ElevatedCard>
  );
}


export default function HomeScreen() {
  const {
    requestPermissions,
    scanForSensors,
    stopScan,
    isScanning,
    discoveredSensors,
    connectToSensor,
    disconnectSensor,
    heartRateMonitor,
    trainer,
    heartRate,
    trainerData,
    averagePower,
  } = useBLE();
  const { ftp, thresholdHeartRate } = useSettings();
  const [scanningFor, setScanningFor] = useState<SensorKind | null>(null);
  const [isPresented, setIsPresented] = useState(false);
  const [isConnecting, setIsConnecting] = useState<DiscoveredSensor | null>(null);
  const [workoutTarget, setWorkoutTarget] = useState<StepTarget | null>(null);
  const startScan = async () => {
    if (await requestPermissions()) scanForSensors();
  };

  const openScanner = (kind: SensorKind) => {
    setScanningFor(kind);
    setIsPresented(true);
    startScan();
  };

  const closeScanner = () => {
    stopScan();
    setIsPresented(false);
    setScanningFor(null);
  };

  const connect = async (sensor: DiscoveredSensor) => {
    closeScanner();
    setIsConnecting(sensor);
    await connectToSensor(sensor);
    setIsConnecting(null);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText style={{ fontSize: 28 }} type="title">Ride</ThemedText>
        <Host matchContents={{ vertical: true }} style={{ width: '100%' }}>
          <Row horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
            <SensorCard
              kind={"trainer" as SensorKind}
              title="Power"
              icon={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
              reading={`${formatReading(trainerData.power, 'W')} · ${formatReading(trainerData.cadence, 'rpm')}`}
              isConnected={trainer && { device: trainer, kind: 'trainer' }}
              onConnect={() => openScanner('trainer')}
              onDisconnect={() => disconnectSensor('trainer')}
              isConnecting={isConnecting}
            />
            <SensorCard
              kind={"heartRate" as SensorKind}
              title="Heart Rate"
              icon={{ ios: 'heart.text.square.fill', android: 'ecg_heart', web: 'ecg_heart' }}
              reading={formatReading(heartRate, 'bpm')}
              isConnected={heartRateMonitor && { device: heartRateMonitor, kind: 'heartRate' }}
              onConnect={() => openScanner('heartRate')}
              onDisconnect={() => disconnectSensor('heartRate')}
              isConnecting={isConnecting}
            />
          </Row>
        </Host>

        <Host style={{ width: '100%', flex: 1 }}>
          <Column modifiers={[fillMaxSize()]} verticalArrangement={{ spacedBy: 18 }}>
            <Row
              horizontalArrangement={{ spacedBy: 12 }}
              modifiers={[fillMaxWidth(), weight(1)]}
            >
              <TrainerReading
                trainerData={trainerData}
                averagePower={averagePower}
                ftp={ftp}
                targetZone={workoutTarget?.metric === 'power' ? workoutTarget.zone : null}
              />
              <HeartRateReading
                reading={heartRate}
                thresholdHeartRate={thresholdHeartRate}
                targetZone={workoutTarget?.metric === 'heartRate' ? workoutTarget.zone : null}
              />
            </Row>

            <RideControls
              power={trainerData.power}
              cadence={trainerData.cadence}
              heartRate={heartRate}
              onTargetChange={setWorkoutTarget}
            />
          </Column>
        </Host>

      </SafeAreaView>

      {scanningFor && (
        <DeviceScanner
          deviceType={scanningFor}
          isPresented={isPresented}
          isScanning={isScanning}
          sensors={discoveredSensors.filter((sensor) => sensor.kind === scanningFor)}
          onRescan={startScan}
          onConnect={connect}
          onClose={closeScanner}
        />
      )}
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
