import { useRideAverages } from '@/hooks/useRideAverages';
import { useStopwatch } from '@/hooks/useStopwatch';
import { useWorkoutRun } from '@/hooks/useWorkoutRun';
import { useSettings } from '@/settings/SettingsProvider';
import { saveRide } from '@/storage/rides';
import { formatDuration } from '@/training/stopwatch';
import type { StepTarget } from '@/training/workout';
import { useWorkout } from '@/workouts/WorkoutProvider';
import { formatReading } from '@/utils/format-reading';
import { AlertDialog, Box, Button, Column, OutlinedButton, Row, Text } from '@expo/ui/jetpack-compose';
import { fillMaxHeight, fillMaxWidth, height, padding, weight } from '@expo/ui/jetpack-compose/modifiers';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { SummaryStat } from './summaryStat';
import { WorkoutSheet } from './workoutSheet';
import { WorkoutStatus } from './workoutStatus';

const BUTTON_PADDING = { top: 18, bottom: 18 };
const BUTTON_HEIGHT = 56;
const CONTROLS_GAP = 12;
const CONTROLS_MODIFIERS = [fillMaxWidth(), height(BUTTON_HEIGHT * 2 + CONTROLS_GAP)];

interface RideControlsProps {
    power: number | undefined;
    cadence: number | undefined;
    heartRate: number | null;
    onTargetChange: (target: StepTarget | null) => void;
}

export const RideControls = ({ power, cadence, heartRate, onTargetChange }: RideControlsProps) => {
    const isMoving = (power ?? 0) > 0 || (cadence ?? 0) > 0;
    const stopwatch = useStopwatch(isMoving);
    const rideAverages = useRideAverages(stopwatch.isRunning, power, heartRate);
    const [isSummaryVisible, setIsSummaryVisible] = useState(false);
    const { saveDataOnDevice } = useSettings();
    const db = useSQLiteContext();
    const workoutRun = useWorkoutRun(stopwatch.elapsedMs);
    const {
        workout,
        setWorkout,
        isSheetOpen: isWorkoutSheetOpen,
        setIsSheetOpen: setIsWorkoutSheetOpen,
        setIsRideActive,
    } = useWorkout();

    useEffect(() => {
        setIsRideActive(stopwatch.hasStarted);
    }, [stopwatch.hasStarted, setIsRideActive]);

    const currentTarget = workoutRun.position?.status === 'active' ? workoutRun.position.step.target : null;
    const targetMetric = currentTarget?.metric ?? null;
    const targetZone = currentTarget?.zone ?? null;
    useEffect(() => {
        onTargetChange(targetMetric && targetZone ? { metric: targetMetric, zone: targetZone } : null);
    }, [targetMetric, targetZone, onTargetChange]);

    const startWorkout = () => {
        setIsWorkoutSheetOpen(false);
        workoutRun.start(workout);
        stopwatch.start();
    };

    const endRide = () => {
        setIsSummaryVisible(false);
        stopwatch.reset();
        rideAverages.reset();
        workoutRun.clear();
    };

    const saveAndEndRide = async () => {
        try {
            await saveRide(db, {
                startedAt: stopwatch.startedAt ?? Date.now() - stopwatch.elapsedMs,
                durationMs: stopwatch.elapsedMs,
                averagePower: rideAverages.averagePower,
                averageHeartRate: rideAverages.averageHeartRate,
                workoutName: workoutRun.name,
            });
            endRide();
        } catch (error) {
            console.warn('Could not save ride', error);
        }
    };

    if (!stopwatch.hasStarted) {
        return (
            <Column verticalArrangement={{ spacedBy: CONTROLS_GAP }} modifiers={CONTROLS_MODIFIERS}>
                <Button contentPadding={BUTTON_PADDING} colors={{ containerColor: '#000' }} modifiers={[fillMaxWidth(), weight(1)]} onClick={stopwatch.start}>
                    <Text>Free ride</Text>
                </Button>
                <Button contentPadding={BUTTON_PADDING} modifiers={[fillMaxWidth(), weight(1)]} onClick={() => setIsWorkoutSheetOpen(true)}>
                    <Text>Set Workout</Text>
                </Button>
                {isWorkoutSheetOpen && (
                    <WorkoutSheet
                        workout={workout}
                        canSave={saveDataOnDevice}
                        onChange={setWorkout}
                        onStart={startWorkout}
                        onClose={() => setIsWorkoutSheetOpen(false)}
                    />
                )}
            </Column>
        );
    }

    return (
        <Column verticalArrangement={{ spacedBy: CONTROLS_GAP }} modifiers={CONTROLS_MODIFIERS}>
            <Box contentAlignment="center" modifiers={[fillMaxWidth(), weight(1)]}>
                {workoutRun.position ? (
                    <WorkoutStatus position={workoutRun.position} elapsedMs={stopwatch.elapsedMs} />
                ) : (
                    <Text style={{ fontSize: 40, fontWeight: 'bold' }}>{formatDuration(stopwatch.elapsedMs)}</Text>
                )}
            </Box>
            <Row horizontalArrangement={{ spacedBy: CONTROLS_GAP }} modifiers={[fillMaxWidth(), weight(1)]}>
            {stopwatch.isRunning && workoutRun.position?.status === 'active' && (
                <OutlinedButton contentPadding={BUTTON_PADDING} modifiers={[weight(1), fillMaxHeight()]} onClick={workoutRun.next}>
                    <Text>Next</Text>
                </OutlinedButton>
            )}
            {!stopwatch.isRunning && (
                <Button contentPadding={BUTTON_PADDING} colors={{ containerColor: '#000' }} modifiers={[weight(1), fillMaxHeight()]} onClick={() => setIsSummaryVisible(true)}>
                    <Text>Finish</Text>
                </Button>
            )}
            <Button contentPadding={BUTTON_PADDING} modifiers={[weight(1), fillMaxHeight()]} onClick={stopwatch.isRunning ? stopwatch.pause : stopwatch.start}>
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
        </Column>
    );
};
