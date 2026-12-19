import { createDefaultWorkout, type Workout } from '@/training/workout';
import { createContext, use, useState, type ReactNode } from 'react';

type WorkoutContextValue = {
  workout: Workout;
  setWorkout: (workout: Workout) => void;
  isSheetOpen: boolean;
  setIsSheetOpen: (isOpen: boolean) => void;
  isRideActive: boolean;
  setIsRideActive: (isActive: boolean) => void;
};

const WorkoutContext = createContext<WorkoutContextValue | null>(null);

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const [workout, setWorkout] = useState<Workout>(createDefaultWorkout);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isRideActive, setIsRideActive] = useState(false);

  return (
    <WorkoutContext value={{ workout, setWorkout, isSheetOpen, setIsSheetOpen, isRideActive, setIsRideActive }}>{children}</WorkoutContext>
  );
}

export function useWorkout() {
  const context = use(WorkoutContext);
  if (!context) throw new Error('useWorkout must be used inside WorkoutProvider');
  return context;
}
