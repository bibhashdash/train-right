import { useTheme } from '@/hooks/use-theme';
import { HEART_RATE_ZONE_SCALE } from '@/training/heart-rate-zones';
import { POWER_ZONE_SCALE } from '@/training/power-zones';
import {
    formatStepDuration,
    parseStepDuration,
    STEP_KIND_LABELS,
    ZONE_COUNT,
    type RepeatBlock,
    type StepKind,
    type StepTarget,
    type TargetMetric,
    type WorkoutStep,
} from '@/training/workout';
import { readableTextColor } from '@/utils/color';
import { Switch, TextInput } from '@expo/ui';
import {
    AlertDialog,
    Box,
    Button,
    Column,
    Row,
    SegmentedButton,
    SingleChoiceSegmentedButtonRow,
    Text,
    TextButton,
} from '@expo/ui/jetpack-compose';
import {
    alpha,
    background,
    border,
    clickable,
    clip,
    fillMaxHeight,
    fillMaxWidth,
    height,
    Shapes,
    verticalScroll,
    weight,
} from '@expo/ui/jetpack-compose/modifiers';
import { useState, type ReactNode } from 'react';

const ZONE_TILE_HEIGHT = 44;
const UNSELECTED_ZONE_ALPHA = 0.3;
const SELECTED_BORDER_WIDTH = 3;

const METRIC_OPTIONS: { metric: TargetMetric; label: string }[] = [
    { metric: 'power', label: 'Power' },
    { metric: 'heartRate', label: 'Heart rate' },
];

const STEP_KINDS: StepKind[] = ['warmUp', 'interval', 'coolDown'];

export const zoneColor = ({ metric, zone }: StepTarget) => {
    const scale = metric === 'power' ? POWER_ZONE_SCALE : HEART_RATE_ZONE_SCALE;
    return scale.zones.find((candidate) => candidate.id === zone)?.color ?? '#888888';
};

interface ChoiceRowProps<T> {
    options: readonly T[];
    selected: T;
    label: (option: T) => string;
    onSelect: (option: T) => void;
}

const ChoiceRow = <T,>({ options, selected, label, onSelect }: ChoiceRowProps<T>) => (
    <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
        {options.map((option) => (
            <SegmentedButton key={label(option)} selected={option === selected} onClick={() => onSelect(option)}>
                <SegmentedButton.Label>
                    <Text>{label(option)}</Text>
                </SegmentedButton.Label>
            </SegmentedButton>
        ))}
    </SingleChoiceSegmentedButtonRow>
);

interface ZoneRowProps {
    metric: TargetMetric;
    selected: number;
    onSelect: (zone: number) => void;
}

const ZoneRow = ({ metric, selected, onSelect }: ZoneRowProps) => {
    const theme = useTheme();
    const zones = Array.from({ length: ZONE_COUNT[metric] }, (_, index) => index + 1);
    return (
        <Row horizontalArrangement={{ spacedBy: 6 }} modifiers={[fillMaxWidth(), height(ZONE_TILE_HEIGHT)]}>
            {zones.map((zone) => {
                const color = zoneColor({ metric, zone });
                const isSelected = zone === selected;
                return (
                    <Box
                        key={zone}
                        contentAlignment="center"
                        modifiers={[
                            weight(1),
                            fillMaxHeight(),
                            alpha(isSelected ? 1 : UNSELECTED_ZONE_ALPHA),
                            clip(Shapes.RoundedCorner(6)),
                            background(color),
                            ...(isSelected ? [border(SELECTED_BORDER_WIDTH, theme.text)] : []),
                            clickable(() => onSelect(zone)),
                        ]}>
                        <Text color={readableTextColor(color)} style={{ typography: 'titleMedium', fontWeight: 'bold' }}>
                            {String(zone)}
                        </Text>
                    </Box>
                );
            })}
        </Row>
    );
};

interface TargetPickerProps {
    target: StepTarget;
    onChange: (target: StepTarget) => void;
}

const TargetPicker = ({ target, onChange }: TargetPickerProps) => {
    return (
        <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
            <ChoiceRow
                options={METRIC_OPTIONS.map((option) => option.metric)}
                selected={target.metric}
                label={(metric) => METRIC_OPTIONS.find((option) => option.metric === metric)?.label ?? metric}
                onSelect={(metric) => onChange({ metric, zone: Math.min(target.zone, ZONE_COUNT[metric]) })}
            />
            <ZoneRow metric={target.metric} selected={target.zone} onSelect={(zone) => onChange({ ...target, zone })} />
        </Column>
    );
};

interface DurationFieldProps {
    label: string;
    text: string;
    onChangeText: (text: string) => void;
}

const DurationField = ({ label, text, onChangeText }: DurationFieldProps) => (
    <Column modifiers={[fillMaxWidth()]}>
        <Text style={{ typography: 'labelLarge' }}>{label}</Text>
        <TextInput
            defaultValue={text}
            onChangeText={onChangeText}
            keyboardType="decimal-pad"
            placeholder="min, or min.ss"
            accessibilityLabel={label}
        />
    </Column>
);

const SectionLabel = ({ children }: { children: ReactNode }) => (
    <Text style={{ typography: 'titleSmall' }}>{children}</Text>
);

interface EditDialogProps {
    title: string;
    canSave: boolean;
    onSave: () => void;
    onDismiss: () => void;
    children: ReactNode;
}

const EditDialog = ({ title, canSave, onSave, onDismiss, children }: EditDialogProps) => (
    <AlertDialog onDismissRequest={onDismiss}>
        <AlertDialog.Title>
            <Text>{title}</Text>
        </AlertDialog.Title>
        <AlertDialog.Text>
            <Column verticalArrangement={{ spacedBy: 16 }} modifiers={[fillMaxWidth(), verticalScroll()]}>
                {children}
            </Column>
        </AlertDialog.Text>
        <AlertDialog.ConfirmButton>
            <Button enabled={canSave} onClick={onSave}>
                <Text>Done</Text>
            </Button>
        </AlertDialog.ConfirmButton>
        <AlertDialog.DismissButton>
            <TextButton onClick={onDismiss}>
                <Text>Cancel</Text>
            </TextButton>
        </AlertDialog.DismissButton>
    </AlertDialog>
);

const durationText = (durationSeconds: number | null) =>
    durationSeconds == null ? '' : formatStepDuration(durationSeconds);

interface StepDialogProps {
    step: WorkoutStep;
    onSave: (step: WorkoutStep) => void;
    onDismiss: () => void;
}

export const StepDialog = ({ step, onSave, onDismiss }: StepDialogProps) => {
    const [kind, setKind] = useState(step.kind);
    const [target, setTarget] = useState(step.target);
    const [isOpen, setIsOpen] = useState(step.durationSeconds == null);
    const [duration, setDuration] = useState(durationText(step.durationSeconds ?? 10 * 60));

    const canBeOpen = kind !== 'interval';
    const durationSeconds = canBeOpen && isOpen ? null : parseStepDuration(duration);
    const canSave = (canBeOpen && isOpen) || durationSeconds != null;

    return (
        <EditDialog
            title="Step"
            canSave={canSave}
            onDismiss={onDismiss}
            onSave={() => onSave({ ...step, kind, target, durationSeconds })}>
            <ChoiceRow options={STEP_KINDS} selected={kind} label={(option) => STEP_KIND_LABELS[option]} onSelect={setKind} />
            <SectionLabel>Target</SectionLabel>
            <TargetPicker target={target} onChange={setTarget} />
            {canBeOpen && (
                <Switch label="Open (tap Next to move on)" value={isOpen} onValueChange={setIsOpen} />
            )}
            {!(canBeOpen && isOpen) && (
                <DurationField label="Duration" text={duration} onChangeText={setDuration} />
            )}
        </EditDialog>
    );
};

interface RepeatDialogProps {
    repeat: RepeatBlock;
    onSave: (repeat: RepeatBlock) => void;
    onDismiss: () => void;
}

export const RepeatDialog = ({ repeat, onSave, onDismiss }: RepeatDialogProps) => {
    const [times, setTimes] = useState(String(repeat.times));
    const [intervalTarget, setIntervalTarget] = useState(repeat.interval.target);
    const [intervalDuration, setIntervalDuration] = useState(durationText(repeat.interval.durationSeconds));
    const [recoveryTarget, setRecoveryTarget] = useState(repeat.recovery.target);
    const [recoveryDuration, setRecoveryDuration] = useState(durationText(repeat.recovery.durationSeconds));

    const parsedTimes = Number(times);
    const intervalSeconds = parseStepDuration(intervalDuration);
    const recoverySeconds = parseStepDuration(recoveryDuration);
    const canSave =
        Number.isInteger(parsedTimes) && parsedTimes >= 1 && parsedTimes <= 50 && intervalSeconds != null && recoverySeconds != null;

    return (
        <EditDialog
            title="Repeat"
            canSave={canSave}
            onDismiss={onDismiss}
            onSave={() =>
                intervalSeconds != null &&
                recoverySeconds != null &&
                onSave({
                    ...repeat,
                    times: parsedTimes,
                    interval: { target: intervalTarget, durationSeconds: intervalSeconds },
                    recovery: { target: recoveryTarget, durationSeconds: recoverySeconds },
                })
            }>
            <Column modifiers={[fillMaxWidth()]}>
                <Text style={{ typography: 'labelLarge' }}>Repeat</Text>
                <TextInput defaultValue={times} onChangeText={setTimes} keyboardType="number-pad" accessibilityLabel="Repeat times" />
            </Column>
            <SectionLabel>Interval</SectionLabel>
            <TargetPicker target={intervalTarget} onChange={setIntervalTarget} />
            <DurationField label="Interval duration" text={intervalDuration} onChangeText={setIntervalDuration} />
            <SectionLabel>Recovery</SectionLabel>
            <TargetPicker target={recoveryTarget} onChange={setRecoveryTarget} />
            <DurationField label="Recovery duration" text={recoveryDuration} onChangeText={setRecoveryDuration} />
        </EditDialog>
    );
};
