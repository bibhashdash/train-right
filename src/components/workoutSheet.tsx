import { deleteWorkout, listWorkouts, saveWorkout, type SavedWorkout } from '@/storage/workouts';
import {
    createRepeat,
    createStep,
    describeItem,
    describeWorkout,
    formatStepDuration,
    formatTarget,
    STEP_KIND_LABELS,
    type Workout,
    type WorkoutItem,
} from '@/training/workout';
import { BottomSheet } from '@expo/ui';
import {
    Button,
    Column,
    IconButton,
    LazyColumn,
    ListItem,
    OutlinedButton,
    RNHostView,
    Row,
    Text,
    TextButton,
} from '@expo/ui/jetpack-compose';
import { clickable, fillMaxHeight, fillMaxWidth, padding, weight } from '@expo/ui/jetpack-compose/modifiers';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { RepeatDialog, StepDialog } from './workoutDialogs';

interface WorkoutSheetProps {
    workout: Workout;
    canSave: boolean;
    onChange: (workout: Workout) => void;
    onStart: () => void;
    onClose: () => void;
}

const itemTitle = (item: WorkoutItem) =>
    item.type === 'step' ? STEP_KIND_LABELS[item.kind] : `Repeat ${item.times} ×`;

const itemDetail = (item: WorkoutItem) =>
    item.type === 'step'
        ? describeItem(item)
        : `${describeItem(item)} / ${formatStepDuration(item.recovery.durationSeconds)} ${formatTarget(item.recovery.target)} recovery`;

const RemoveIcon = () => (
    <RNHostView matchContents>
        <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={20} />
    </RNHostView>
);

export const WorkoutSheet = ({ workout, canSave, onChange, onStart, onClose }: WorkoutSheetProps) => {
    const db = useSQLiteContext();
    const [editing, setEditing] = useState<WorkoutItem | null>(null);
    const [savedWorkouts, setSavedWorkouts] = useState<SavedWorkout[]>([]);
    const [isSaved, setIsSaved] = useState(false);

    const refreshSaved = () =>
        listWorkouts(db)
            .then(setSavedWorkouts)
            .catch((error) => console.warn('Could not load workouts', error));

    useEffect(() => {
        if (!canSave) return;
        listWorkouts(db)
            .then(setSavedWorkouts)
            .catch((error) => console.warn('Could not load workouts', error));
    }, [db, canSave]);

    const updateWorkout = (next: Workout) => {
        setIsSaved(false);
        onChange(next);
    };

    const saveItem = (item: WorkoutItem) => {
        const exists = workout.some((candidate) => candidate.id === item.id);
        updateWorkout(exists ? workout.map((candidate) => (candidate.id === item.id ? item : candidate)) : [...workout, item]);
        setEditing(null);
    };

    const removeItem = (id: string) => updateWorkout(workout.filter((item) => item.id !== id));

    const saveCurrent = () =>
        saveWorkout(db, describeWorkout(workout), workout)
            .then(() => {
                setIsSaved(true);
                return refreshSaved();
            })
            .catch((error) => console.warn('Could not save workout', error));

    const removeSaved = (id: number) =>
        deleteWorkout(db, id)
            .then(refreshSaved)
            .catch((error) => console.warn('Could not delete workout', error));

    return (
        <BottomSheet isPresented onDismiss={onClose} snapPoints={['full']}>
            <Column modifiers={[fillMaxHeight()]}>
                <Text style={{ typography: 'titleLarge' }} modifiers={[padding(0, 0, 0, 12)]}>
                    Set workout
                </Text>
                <LazyColumn verticalArrangement={{ spacedBy: 4 }} modifiers={[weight(1), fillMaxWidth()]}>
                    {savedWorkouts.length > 0 && (
                        <Text style={{ typography: 'titleSmall' }} modifiers={[padding(0, 8, 0, 4)]}>
                            Saved
                        </Text>
                    )}
                    {savedWorkouts.map((saved) => (
                        <ListItem key={`saved-${saved.id}`} modifiers={[clickable(() => updateWorkout(saved.workout))]}>
                            <ListItem.HeadlineContent>
                                <Text>{saved.name}</Text>
                            </ListItem.HeadlineContent>
                            <ListItem.TrailingContent>
                                <IconButton onClick={() => removeSaved(saved.id)}>
                                    <RemoveIcon />
                                </IconButton>
                            </ListItem.TrailingContent>
                        </ListItem>
                    ))}
                    {savedWorkouts.length > 0 && (
                        <Text style={{ typography: 'titleSmall' }} modifiers={[padding(0, 16, 0, 4)]}>
                            This workout
                        </Text>
                    )}
                    {workout.map((item) => (
                        <ListItem key={item.id} modifiers={[clickable(() => setEditing(item))]}>
                            <ListItem.HeadlineContent>
                                <Text>{itemTitle(item)}</Text>
                            </ListItem.HeadlineContent>
                            <ListItem.SupportingContent>
                                <Text>{itemDetail(item)}</Text>
                            </ListItem.SupportingContent>
                            <ListItem.TrailingContent>
                                <IconButton onClick={() => removeItem(item.id)}>
                                    <RemoveIcon />
                                </IconButton>
                            </ListItem.TrailingContent>
                        </ListItem>
                    ))}
                    <Row horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth(), padding(0, 8, 0, 8)]}>
                        <OutlinedButton modifiers={[weight(1)]} onClick={() => setEditing(createStep('interval'))}>
                            <Text>Add step</Text>
                        </OutlinedButton>
                        <OutlinedButton modifiers={[weight(1)]} onClick={() => setEditing(createRepeat())}>
                            <Text>Add repeat</Text>
                        </OutlinedButton>
                    </Row>
                </LazyColumn>
                <Row
                    verticalAlignment="center"
                    horizontalArrangement={{ spacedBy: 12 }}
                    modifiers={[fillMaxWidth(), padding(0, 8, 0, 16)]}>
                    <TextButton onClick={onClose}>
                        <Text>Close</Text>
                    </TextButton>
                    {canSave && (
                        <TextButton enabled={!isSaved && workout.length > 0} onClick={saveCurrent}>
                            <Text>{isSaved ? 'Saved' : 'Save'}</Text>
                        </TextButton>
                    )}
                    <Button enabled={workout.length > 0} modifiers={[weight(1)]} onClick={onStart}>
                        <Text>Start</Text>
                    </Button>
                </Row>
            </Column>

            {editing?.type === 'step' && (
                <StepDialog step={editing} onSave={saveItem} onDismiss={() => setEditing(null)} />
            )}
            {editing?.type === 'repeat' && (
                <RepeatDialog repeat={editing} onSave={saveItem} onDismiss={() => setEditing(null)} />
            )}
        </BottomSheet>
    );
};
