import { useRideAverages } from '@/hooks/useRideAverages';
import { useStopwatch } from '@/hooks/useStopwatch';
import { useSettings } from '@/settings/SettingsProvider';
import { saveRide } from '@/storage/rides';
import { formatDuration } from '@/training/stopwatch';
import { formatReading } from '@/utils/format-reading';
import { AlertDialog, Button, Column, OutlinedButton, Row, Text } from '@expo/ui/jetpack-compose';
import { fillMaxWidth, padding, weight } from '@expo/ui/jetpack-compose/modifiers';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { SummaryStat } from './summaryStat';

const BUTTON_PADDING = { top: 18, bottom: 18 };

interface RideControlsProps {
    power: number | undefined;
    cadence: number | undefined;
    heartRate: number | null;
}

export const RideControls = ({ power, cadence, heartRate }: RideControlsProps) => {
    const isMoving = (power ?? 0) > 0 || (cadence ?? 0) > 0;
    const stopwatch = useStopwatch(isMoving);
    const rideAverages = useRideAverages(stopwatch.isRunning, power, heartRate);
    const [isSummaryVisible, setIsSummaryVisible] = useState(false);
    const { saveDataOnDevice } = useSettings();
    const db = useSQLiteContext();

    const endRide = () => {
        setIsSummaryVisible(false);
        stopwatch.reset();
        rideAverages.reset();
    };

    const saveAndEndRide = async () => {
        try {
            await saveRide(db, {
                startedAt: stopwatch.startedAt ?? Date.now() - stopwatch.elapsedMs,
                durationMs: stopwatch.elapsedMs,
                averagePower: rideAverages.averagePower,
                averageHeartRate: rideAverages.averageHeartRate,
            });
            endRide();
        } catch (error) {
            console.warn('Could not save ride', error);
        }
    };

    if (!stopwatch.hasStarted) {
        return (
            <>
                <Button contentPadding={BUTTON_PADDING} colors={{ containerColor: '#000' }} modifiers={[fillMaxWidth()]} onClick={stopwatch.start}>
                    <Text>Free ride</Text>
                </Button>
                {/* <Button contentPadding={BUTTON_PADDING} modifiers={[fillMaxWidth()]}>
                    <Text>Workout</Text>
                </Button> */}
            </>
        );
    }

    return (
        <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
            <Column modifiers={[weight(1)]}>
                <Text style={{ fontSize: 40, fontWeight: 'bold' }}>{formatDuration(stopwatch.elapsedMs)}</Text>
            </Column>
            {!stopwatch.isRunning && (
                <Button contentPadding={BUTTON_PADDING} colors={{ containerColor: '#000' }} onClick={() => setIsSummaryVisible(true)}>
                    <Text>Finish</Text>
                </Button>
            )}
            <Button contentPadding={BUTTON_PADDING} onClick={stopwatch.isRunning ? stopwatch.pause : stopwatch.start}>
                <Text>{stopwatch.isRunning ? 'Pause' : 'Resume'}</Text>
            </Button>

            {isSummaryVisible && (
                <AlertDialog
                    onDismissRequest={() => setIsSummaryVisible(false)}
                    properties={{ usePlatformDefaultWidth: false }}
                    modifiers={[padding(16, 0, 16, 0), fillMaxWidth()]}
                >
                    <AlertDialog.Title>
                        <Text>Summary</Text>
                    </AlertDialog.Title>
                    <AlertDialog.Text>
                        <Column verticalArrangement={{ spacedBy: 16 }} modifiers={[fillMaxWidth()]}>
                        <Row horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                            <SummaryStat
                                icon={{ ios: 'timer', android: 'timer', web: 'timer' }}
                                label="Time"
                                value={formatDuration(stopwatch.elapsedMs)}
                            />
                            <SummaryStat
                                icon={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
                                label="Power"
                                value={formatReading(rideAverages.averagePower, 'W')}
                            />
                            <SummaryStat
                                icon={{ ios: 'heart.text.square.fill', android: 'ecg_heart', web: 'ecg_heart' }}
                                label="HR"
                                value={formatReading(rideAverages.averageHeartRate, 'bpm')}
                            />
                        </Row>
                        {!saveDataOnDevice && (
                            <Text style={{ typography: 'bodyMedium' }}>
                                Saving is off, so this ride stays off your phone. Closing this discards it.
                            </Text>
                        )}
                        </Column>
                    </AlertDialog.Text>
                    {saveDataOnDevice ? (
                        <>
                            <AlertDialog.ConfirmButton>
                                <Button onClick={saveAndEndRide}>
                                    <Text>Save on phone</Text>
                                </Button>
                            </AlertDialog.ConfirmButton>
                            <AlertDialog.DismissButton>
                                <OutlinedButton onClick={endRide}>
                                    <Text>Discard</Text>
                                </OutlinedButton>
                            </AlertDialog.DismissButton>
                        </>
                    ) : (
                        <AlertDialog.ConfirmButton>
                            <Button onClick={endRide}>
                                <Text>Close</Text>
                            </Button>
                        </AlertDialog.ConfirmButton>
                    )}
                </AlertDialog>
            )}
        </Row>
    );
};
