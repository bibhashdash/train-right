import { DiscoveredSensor, SensorKind } from '@/hooks/useBLE';
import { BottomSheet } from '@expo/ui';
import { Button, CircularProgressIndicator, Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { align, fillMaxWidth, padding } from '@expo/ui/jetpack-compose/modifiers';

const SCANNER_TITLES: Record<SensorKind, string> = {
    trainer: 'Connect a power source',
    heartRate: 'Connect a heart rate monitor',
};

interface DeviceScannerProps {
    deviceType: SensorKind;
    isPresented: boolean;
    isScanning: boolean;
    sensors: DiscoveredSensor[];
    onRescan: () => void;
    onConnect: (sensor: DiscoveredSensor) => void;
    onClose: () => void;
}

export const DeviceScanner = ({ deviceType, isPresented, isScanning, sensors, onRescan, onConnect, onClose }: DeviceScannerProps) => {
    return (
        <BottomSheet isPresented={isPresented} onDismiss={onClose}>
            <Column>
                <Text style={{ typography: 'titleLarge' }} modifiers={[padding(0, 0, 0, 12)]}>
                    {SCANNER_TITLES[deviceType]}
                </Text>
                {isScanning && sensors.length === 0 && (
                    <CircularProgressIndicator modifiers={[align('centerHorizontally')]} />
                )}
                {sensors.map((sensor) => (
                    <TextButton key={sensor.device.id} onClick={() => onConnect(sensor)}>
                        <Text>{sensor.device.name ?? sensor.device.localName ?? sensor.device.id}</Text>
                    </TextButton>
                ))}
                <Row modifiers={[fillMaxWidth()]} horizontalArrangement={'spaceBetween'}>
                    <Button onClick={onRescan}>
                        <Text>Rescan</Text>
                    </Button>
                    <Button onClick={onClose}>
                        <Text>Close</Text>
                    </Button>
                </Row>
            </Column>
        </BottomSheet>
    )
}
