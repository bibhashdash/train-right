import * as Device from 'expo-device';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedIcon } from '@/components/animated-icon';
import { HintRow } from '@/components/hint-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { useState } from 'react';
import useBLE, { type DiscoveredSensor, type SensorKind } from '@/hooks/useBLE';

type SensorCardProps = {
  title: string;
  reading: string;
  isConnected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
};

function SensorCard({ title, reading, isConnected, onConnect, onDisconnect }: SensorCardProps) {
  return (
    <View style={styles.sensorCard}>
      <ThemedText>{title}</ThemedText>
      <ThemedText type="smallBold">{reading}</ThemedText>
      <TouchableOpacity onPress={isConnected ? onDisconnect : onConnect}>
        <ThemedText type="small">{isConnected ? 'Disconnect' : 'Connect'}</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const formatReading = (value: number | null | undefined, unit: string) =>
  value == null ? '--' : `${Math.round(value)} ${unit}`;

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
  } = useBLE();
  const [scanningFor, setScanningFor] = useState<SensorKind | null>(null);

  const startScan = async (kind: SensorKind) => {
    if (await requestPermissions()) {
      setScanningFor(kind);
      scanForSensors();
    }
  };

  const connect = async (sensor: DiscoveredSensor) => {
    setScanningFor(null);
    await connectToSensor(sensor);
  };

  const cancelScan = () => {
    stopScan();
    setScanningFor(null);
  };

  const sensorsToPick = discoveredSensors.filter((sensor) => sensor.kind === scanningFor);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title">Ride</ThemedText>
        <View style={styles.sensorRow}>
          <SensorCard
            title="Power Source"
            reading={`${formatReading(trainerData.power, 'W')} · ${formatReading(trainerData.cadence, 'rpm')}`}
            isConnected={trainer !== null}
            onConnect={() => startScan('trainer')}
            onDisconnect={() => disconnectSensor('trainer')}
          />
          <SensorCard
            title="Heart Rate"
            reading={formatReading(heartRate, 'bpm')}
            isConnected={heartRateMonitor !== null}
            onConnect={() => startScan('heartRate')}
            onDisconnect={() => disconnectSensor('heartRate')}
          />
        </View>

        {scanningFor && (
          <View style={styles.sensorList}>
            <ThemedText type="smallBold">
              {isScanning ? 'Searching…' : 'Search stopped'}
            </ThemedText>
            {sensorsToPick.map((sensor) => (
              <TouchableOpacity key={sensor.device.id} onPress={() => connect(sensor)}>
                <ThemedText>{sensor.device.name ?? sensor.device.localName ?? sensor.device.id}</ThemedText>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={cancelScan}>
              <ThemedText type="small">Cancel</ThemedText>
            </TouchableOpacity>
          </View>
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
    // alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  sensorRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-evenly',
  },
  sensorCard: {
    borderRadius: 12,
    borderColor: Colors.light.textSecondary,
    borderWidth: 2,
    flex: 1,
    padding: Spacing.one,
    alignItems: 'center',
    gap: Spacing.half,
  },
  sensorList: {
    gap: Spacing.two,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  titleContainer: {
    gap: Spacing.half,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  title: {
    textAlign: 'center',
  },
  code: {
    textTransform: 'uppercase',
  },
  stepContainer: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
  },
});
