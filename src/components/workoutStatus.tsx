import { formatDuration } from '@/training/stopwatch';
import { formatTarget, type WorkoutPosition } from '@/training/workout';
import { readableTextColor } from '@/utils/color';
import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import { background, clip, fillMaxSize, padding, Shapes, weight } from '@expo/ui/jetpack-compose/modifiers';
import { zoneColor } from './workoutDialogs';

interface WorkoutStatusProps {
    position: WorkoutPosition;
    elapsedMs: number;
}

export const WorkoutStatus = ({ position, elapsedMs }: WorkoutStatusProps) => (
    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxSize()]}>
        <Column verticalArrangement={{ spacedBy: 2 }} modifiers={[weight(1)]}>
            {position.status === 'active' ? (
                <>
                    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                        <Box
                            modifiers={[
                                clip(Shapes.RoundedCorner(6)),
                                background(zoneColor(position.step.target)),
                                padding(6, 1, 6, 1),
                            ]}>
                            <Text
                                color={readableTextColor(zoneColor(position.step.target))}
                                style={{ typography: 'labelMedium', fontWeight: 'bold' }}>
                                {formatTarget(position.step.target)}
                            </Text>
                        </Box>
                        <Text style={{ typography: 'labelLarge' }}>{position.step.label}</Text>
                    </Row>
                    <Text style={{ fontSize: 28, fontWeight: 'bold' }}>
                        {formatDuration(position.remainingMs ?? position.stepElapsedMs)}
                    </Text>
                </>
            ) : (
                <>
                    <Text style={{ typography: 'labelLarge' }}>Workout complete</Text>
                    <Text style={{ fontSize: 28, fontWeight: 'bold' }}>{formatDuration(elapsedMs)}</Text>
                </>
            )}
        </Column>
        {position.status === 'active' && (
            <Column horizontalAlignment="end">
                <Text style={{ typography: 'labelSmall' }}>Total</Text>
                <Text style={{ typography: 'titleMedium' }}>{formatDuration(elapsedMs)}</Text>
            </Column>
        )}
    </Row>
);
