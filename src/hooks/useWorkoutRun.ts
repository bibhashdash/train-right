import {
  describeWorkout,
  planWorkout,
  workoutPositionAt,
  type PlannedStep,
  type StepEnds,
  type Workout,
} from '@/training/workout';
import { useEffect, useRef, useState } from 'react';
import { Vibration } from 'react-native';

const STEP_CHANGE_VIBRATION = [0, 300, 150, 300];

type ActiveWorkout = {
  name: string;
  steps: PlannedStep[];
};

export function useWorkoutRun(elapsedMs: number) {
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [stepEnds, setStepEnds] = useState<StepEnds>({});

  const position = activeWorkout ? workoutPositionAt(activeWorkout.steps, stepEnds, elapsedMs) : null;
  const stepKey = position == null ? null : position.status === 'active' ? position.stepIndex : 'complete';

  const previousStepKey = useRef(stepKey);
  useEffect(() => {
    if (previousStepKey.current != null && stepKey != null && previousStepKey.current !== stepKey) {
      Vibration.vibrate(STEP_CHANGE_VIBRATION);
    }
    previousStepKey.current = stepKey;
  }, [stepKey]);

  const start = (workout: Workout) => {
    setActiveWorkout({ name: describeWorkout(workout), steps: planWorkout(workout) });
    setStepEnds({});
  };

  const next = () => {
    if (position?.status !== 'active') return;
    const { stepIndex } = position;
    setStepEnds((current) => ({ ...current, [stepIndex]: elapsedMs }));
  };

  const clear = () => {
    setActiveWorkout(null);
    setStepEnds({});
  };

  return { name: activeWorkout?.name ?? null, position, start, next, clear };
}
