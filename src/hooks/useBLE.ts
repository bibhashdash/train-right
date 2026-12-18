import { useEffect, useRef, useState } from "react";
import { PermissionsAndroid, Platform, type Permission } from "react-native";

import * as ExpoDevice from "expo-device";
import {
  BleError,
  BleErrorCode,
  BleManager,
  Characteristic,
  Device,
} from "react-native-ble-plx";

import {
  base64ToBytes,
  cadenceBetween,
  CYCLING_POWER_MEASUREMENT,
  CYCLING_POWER_SERVICE,
  FITNESS_MACHINE_SERVICE,
  HEART_RATE_MEASUREMENT,
  HEART_RATE_SERVICE,
  INDOOR_BIKE_DATA,
  parseCyclingPowerMeasurement,
  parseHeartRateMeasurement,
  parseIndoorBikeData,
  type CrankData,
  type TrainerData,
} from "@/ble/gatt";
import { addToWindow, averageOf, type TimedSample } from "@/training/rolling-average";

export type SensorKind = "heartRate" | "trainer";

export type DiscoveredSensor = {
  device: Device;
  kind: SensorKind;
};

const SCAN_SERVICES = [
  HEART_RATE_SERVICE,
  FITNESS_MACHINE_SERVICE,
  CYCLING_POWER_SERVICE,
];

const CADENCE_TIMEOUT_MS = 3000;
const POWER_AVERAGE_WINDOW_MS = 3000;

const EXPECTED_DISCONNECT_ERRORS = [
  BleErrorCode.OperationCancelled,
  BleErrorCode.DeviceDisconnected,
];

let bleManager: BleManager | null = null;

function getBleManager() {
  bleManager ??= new BleManager();
  return bleManager;
}

function sensorKindOf(serviceUUIDs: string[] | null): SensorKind | null {
  const services = (serviceUUIDs ?? []).map((uuid) => uuid.toLowerCase());
  if (
    services.includes(FITNESS_MACHINE_SERVICE) ||
    services.includes(CYCLING_POWER_SERVICE)
  ) {
    return "trainer";
  }
  if (services.includes(HEART_RATE_SERVICE)) return "heartRate";
  return null;
}

function onNotification(handleBytes: (bytes: Uint8Array) => void) {
  return (error: BleError | null, characteristic: Characteristic | null) => {
    if (error) {
      if (!EXPECTED_DISCONNECT_ERRORS.includes(error.errorCode)) {
        console.warn("BLE notification error", error.message);
      }
      return;
    }
    if (characteristic?.value) handleBytes(base64ToBytes(characteristic.value));
  };
}

async function requestPermissions() {
  if (Platform.OS !== "android") return true;

  const permissions: Permission[] =
    (ExpoDevice.platformApiLevel ?? -1) < 31
      ? [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION]
      : [
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ];

  const results = await PermissionsAndroid.requestMultiple(permissions);
  return permissions.every(
    (permission) => results[permission] === PermissionsAndroid.RESULTS.GRANTED
  );
}

function useBLE() {
  const [discoveredSensors, setDiscoveredSensors] = useState<DiscoveredSensor[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [heartRateMonitor, setHeartRateMonitor] = useState<Device | null>(null);
  const [trainer, setTrainer] = useState<Device | null>(null);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [trainerData, setTrainerData] = useState<TrainerData>({});
  const lastCrankEvent = useRef<{ crank: CrankData; receivedAt: number } | null>(null);
  const [averagePower, setAveragePower] = useState<number | null>(null);
  const powerSamples = useRef<TimedSample[]>([]);

  useEffect(() => () => void bleManager?.stopDeviceScan(), []);

  const scanForSensors = () => {
    setDiscoveredSensors([]);
    setIsScanning(true);
    getBleManager().startDeviceScan(SCAN_SERVICES, null, (error, device) => {
      if (error) {
        console.warn("BLE scan failed", error.message);
        setIsScanning(false);
        return;
      }
      if (!device) return;

      const kind = sensorKindOf(device.serviceUUIDs);
      if (!kind) return;

      setDiscoveredSensors((sensors) =>
        sensors.some((sensor) => sensor.device.id === device.id)
          ? sensors
          : [...sensors, { device, kind }]
      );
    });
  };

  const stopScan = () => {
    void bleManager?.stopDeviceScan();
    setIsScanning(false);
  };

  const clearSensor = (kind: SensorKind) => {
    if (kind === "heartRate") {
      setHeartRateMonitor(null);
      setHeartRate(null);
    } else {
      setTrainer(null);
      setTrainerData({});
      lastCrankEvent.current = null;
      powerSamples.current = [];
      setAveragePower(null);
    }
  };

  const recordPower = (power: number | undefined) => {
    if (power === undefined) return;
    powerSamples.current = addToWindow(
      powerSamples.current,
      { value: power, at: Date.now() },
      POWER_AVERAGE_WINDOW_MS
    );
    setAveragePower(averageOf(powerSamples.current));
  };

  const updateCadenceFromCrank = (crank: CrankData): number | undefined => {
    const now = Date.now();
    const previous = lastCrankEvent.current;

    if (!previous) {
      lastCrankEvent.current = { crank, receivedAt: now };
      return undefined;
    }

    const cadence = cadenceBetween(previous.crank, crank);
    if (cadence !== null) {
      lastCrankEvent.current = { crank, receivedAt: now };
      return cadence;
    }

    return now - previous.receivedAt > CADENCE_TIMEOUT_MS ? 0 : undefined;
  };

  const streamTrainerData = async (device: Device) => {
    const serviceUUIDs = (await device.services()).map((service) =>
      service.uuid.toLowerCase()
    );

    if (serviceUUIDs.includes(FITNESS_MACHINE_SERVICE)) {
      device.monitorCharacteristicForService(
        FITNESS_MACHINE_SERVICE,
        INDOOR_BIKE_DATA,
        onNotification((bytes) => {
          const data = parseIndoorBikeData(bytes);
          recordPower(data.power);
          setTrainerData((previous) => ({ ...previous, ...data }));
        })
      );
      return;
    }

    if (serviceUUIDs.includes(CYCLING_POWER_SERVICE)) {
      device.monitorCharacteristicForService(
        CYCLING_POWER_SERVICE,
        CYCLING_POWER_MEASUREMENT,
        onNotification((bytes) => {
          const { power, crank } = parseCyclingPowerMeasurement(bytes);
          const cadence = crank ? updateCadenceFromCrank(crank) : undefined;
          recordPower(power);
          setTrainerData((previous) => ({
            ...previous,
            power,
            ...(cadence !== undefined && { cadence }),
          }));
        })
      );
      return;
    }

    throw new Error("Device has no Fitness Machine or Cycling Power service");
  };

  const connectToSensor = async ({ device, kind }: DiscoveredSensor) => {
    stopScan();
    setIsConnecting(true)
    try {
      const connected = await device.connect();
      await connected.discoverAllServicesAndCharacteristics();

      if (kind === "heartRate") {
        connected.monitorCharacteristicForService(
          HEART_RATE_SERVICE,
          HEART_RATE_MEASUREMENT,
          onNotification((bytes) => setHeartRate(parseHeartRateMeasurement(bytes)))
        );
        setHeartRateMonitor(connected);
      } else {
        await streamTrainerData(connected);
        setTrainer(connected);
      }

      const disconnection = connected.onDisconnected(() => {
        disconnection.remove();
        clearSensor(kind);
      });
      setIsConnecting(false)
      return true;
    } catch (error) {
      console.warn("Failed to connect to sensor", error);
      await device.cancelConnection().catch(() => undefined);
      setIsConnecting(false)
      return false;
    }
  };

  const disconnectSensor = async (kind: SensorKind) => {
    setIsConnecting(true);
    const device = kind === "heartRate" ? heartRateMonitor : trainer;
    try {
      await device?.cancelConnection();
    } catch (error) {
      console.warn("Failed to disconnect sensor", error);
    } finally {
      clearSensor(kind);
      setIsConnecting(false);
    }
  };

  return {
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
    isConnecting
  };
}

export default useBLE;
