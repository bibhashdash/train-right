export type StopwatchState = {
  hasStarted: boolean;
  startedAt: number | null;
  elapsedBankedMs: number;
  runningSince: number | null;
  movingBankedMs: number;
  movingSince: number | null;
};

export const INITIAL_STOPWATCH: StopwatchState = {
  hasStarted: false,
  startedAt: null,
  elapsedBankedMs: 0,
  runningSince: null,
  movingBankedMs: 0,
  movingSince: null,
};

const since = (start: number | null, now: number) => (start === null ? 0 : Math.max(0, now - start));

export function startStopwatch(state: StopwatchState, now: number, isMoving: boolean): StopwatchState {
  if (state.runningSince !== null) return state;
  return {
    ...state,
    hasStarted: true,
    startedAt: state.startedAt ?? now,
    runningSince: now,
    movingSince: isMoving ? now : null,
  };
}

export function pauseStopwatch(state: StopwatchState, now: number): StopwatchState {
  if (state.runningSince === null) return state;
  return {
    ...state,
    elapsedBankedMs: state.elapsedBankedMs + since(state.runningSince, now),
    runningSince: null,
    movingBankedMs: state.movingBankedMs + since(state.movingSince, now),
    movingSince: null,
  };
}

export function updateMoving(state: StopwatchState, now: number, isMoving: boolean): StopwatchState {
  if (state.runningSince === null) return state;
  if (isMoving && state.movingSince === null) return { ...state, movingSince: now };
  if (!isMoving && state.movingSince !== null) {
    return {
      ...state,
      movingBankedMs: state.movingBankedMs + since(state.movingSince, now),
      movingSince: null,
    };
  }
  return state;
}

export const elapsedMsAt = (state: StopwatchState, now: number) =>
  state.elapsedBankedMs + since(state.runningSince, now);

export const movingMsAt = (state: StopwatchState, now: number) =>
  state.movingBankedMs + since(state.movingSince, now);

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return hours > 0
    ? `${hours}:${twoDigits(minutes)}:${twoDigits(seconds)}`
    : `${twoDigits(minutes)}:${twoDigits(seconds)}`;
}
