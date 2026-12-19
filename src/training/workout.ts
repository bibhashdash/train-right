export type TargetMetric = 'power' | 'heartRate';

export type StepTarget = {
  metric: TargetMetric;
  zone: number;
};

export type StepKind = 'warmUp' | 'interval' | 'coolDown';

export type WorkoutStep = {
  type: 'step';
  id: string;
  kind: StepKind;
  target: StepTarget;
  durationSeconds: number | null;
};

export type TimedSegment = {
  target: StepTarget;
  durationSeconds: number;
};

export type RepeatBlock = {
  type: 'repeat';
  id: string;
  times: number;
  interval: TimedSegment;
  recovery: TimedSegment;
};

export type WorkoutItem = WorkoutStep | RepeatBlock;

export type Workout = WorkoutItem[];

export type PlannedStepKind = StepKind | 'recovery';

export type PlannedStep = {
  kind: PlannedStepKind;
  label: string;
  target: StepTarget;
  durationMs: number | null;
};

export const ZONE_COUNT: Record<TargetMetric, number> = { power: 7, heartRate: 5 };

export const STEP_KIND_LABELS: Record<PlannedStepKind, string> = {
  warmUp: 'Warm up',
  interval: 'Interval',
  recovery: 'Recovery',
  coolDown: 'CD',
};

const METRIC_LABELS: Record<TargetMetric, string> = { power: 'Power', heartRate: 'HR' };

let nextId = 0;
export const createItemId = () => `${Date.now().toString(36)}-${(nextId++).toString(36)}`;

export const createStep = (kind: StepKind): WorkoutStep => ({
  type: 'step',
  id: createItemId(),
  kind,
  target: { metric: 'power', zone: kind === 'coolDown' ? 1 : 2 },
  durationSeconds: kind === 'interval' ? 5 * 60 : null,
});

export const createRepeat = (): RepeatBlock => ({
  type: 'repeat',
  id: createItemId(),
  times: 5,
  interval: { target: { metric: 'power', zone: 4 }, durationSeconds: 4 * 60 },
  recovery: { target: { metric: 'power', zone: 1 }, durationSeconds: 2 * 60 },
});

export const createDefaultWorkout = (): Workout => [createStep('warmUp'), createRepeat(), createStep('coolDown')];

export const formatTarget = ({ metric, zone }: StepTarget) => `${METRIC_LABELS[metric]} Z${zone}`;

export const formatStepDuration = (durationSeconds: number | null) => {
  if (durationSeconds == null) return 'Open';
  const minutes = Math.floor(durationSeconds / 60);
  const seconds = durationSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

export const parseStepDuration = (text: string): number | null => {
  const match = /^\s*(\d{1,3})(?:[:.]([0-5]\d))?\s*$/.exec(text);
  if (!match) return null;
  const seconds = Number(match[1]) * 60 + Number(match[2] ?? 0);
  return seconds > 0 ? seconds : null;
};

export const describeItem = (item: WorkoutItem) =>
  item.type === 'step'
    ? `${formatStepDuration(item.durationSeconds)} · ${formatTarget(item.target)}`
    : `${item.times} × ${formatStepDuration(item.interval.durationSeconds)} ${formatTarget(item.interval.target)}`;

export const describeWorkout = (workout: Workout) => {
  const repeats = workout.filter((item): item is RepeatBlock => item.type === 'repeat').map(describeItem);
  if (repeats.length > 0) return repeats.join(', ');
  const intervals = workout.filter((item) => item.type === 'step' && item.kind === 'interval').length;
  return intervals > 0 ? `${intervals} × interval` : 'Workout';
};

export const planWorkout = (workout: Workout): PlannedStep[] =>
  workout.flatMap((item): PlannedStep[] => {
    if (item.type === 'step') {
      return [
        {
          kind: item.kind,
          label: STEP_KIND_LABELS[item.kind],
          target: item.target,
          durationMs: item.durationSeconds == null ? null : item.durationSeconds * 1000,
        },
      ];
    }
    return Array.from({ length: item.times }, (_, index): PlannedStep[] => {
      const round = `${index + 1}/${item.times}`;
      const interval: PlannedStep = {
        kind: 'interval',
        label: `Interval ${round}`,
        target: item.interval.target,
        durationMs: item.interval.durationSeconds * 1000,
      };
      if (index === item.times - 1) return [interval];
      return [
        interval,
        {
          kind: 'recovery',
          label: `Recovery ${round}`,
          target: item.recovery.target,
          durationMs: item.recovery.durationSeconds * 1000,
        },
      ];
    }).flat();
  });

export type StepEnds = Readonly<Record<number, number>>;

export type WorkoutPosition =
  | { status: 'active'; stepIndex: number; step: PlannedStep; stepElapsedMs: number; remainingMs: number | null }
  | { status: 'complete' };

export function workoutPositionAt(plan: readonly PlannedStep[], stepEnds: StepEnds, elapsedMs: number): WorkoutPosition {
  let stepStartMs = 0;
  for (let stepIndex = 0; stepIndex < plan.length; stepIndex++) {
    const step = plan[stepIndex];
    const scheduledEndMs = step.durationMs == null ? Infinity : stepStartMs + step.durationMs;
    const stepEndMs = Math.min(stepEnds[stepIndex] ?? Infinity, scheduledEndMs);
    if (elapsedMs < stepEndMs) {
      return {
        status: 'active',
        stepIndex,
        step,
        stepElapsedMs: elapsedMs - stepStartMs,
        remainingMs: step.durationMs == null ? null : stepEndMs - elapsedMs,
      };
    }
    stepStartMs = stepEndMs;
  }
  return { status: 'complete' };
}

export const workoutTimedDurationMs = (workout: Workout) =>
  planWorkout(workout).reduce((total, step) => total + (step.durationMs ?? 0), 0);

export const workoutHasOpenSteps = (workout: Workout) =>
  workout.some((item) => item.type === 'step' && item.durationSeconds == null);

export const outlineWorkout = (workout: Workout) =>
  workout
    .map((item) =>
      item.type === 'step'
        ? STEP_KIND_LABELS[item.kind]
        : `${item.times} × ${formatStepDuration(item.interval.durationSeconds)}`
    )
    .join(' · ');
