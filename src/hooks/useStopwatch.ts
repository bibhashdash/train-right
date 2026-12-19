import { useEffect, useRef, useState } from 'react';

import {
  elapsedMsAt,
  INITIAL_STOPWATCH,
  movingMsAt,
  pauseStopwatch,
  startStopwatch,
  updateMoving,
} from '@/training/stopwatch';

const TICK_MS = 250;

export function useStopwatch(isMoving: boolean) {
  const [state, setState] = useState(INITIAL_STOPWATCH);
  const [now, setNow] = useState(() => Date.now());
  const isRunning = state.runningSince !== null;

  const isMovingRef = useRef(isMoving);

  useEffect(() => {
    isMovingRef.current = isMoving;
  }, [isMoving]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const tickAt = Date.now();
      setState((current) => updateMoving(current, tickAt, isMovingRef.current));
      setNow(tickAt);
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [isRunning]);

  const start = () => {
    const startedAt = Date.now();
    setNow(startedAt);
    setState((current) => startStopwatch(current, startedAt, isMoving));
  };

  const pause = () => {
    const pausedAt = Date.now();
    setNow(pausedAt);
    setState((current) => pauseStopwatch(current, pausedAt));
  };

  const reset = () => setState(INITIAL_STOPWATCH);

  return {
    elapsedMs: elapsedMsAt(state, now),
    movingMs: movingMsAt(state, now),
    isRunning,
    hasStarted: state.hasStarted,
    startedAt: state.startedAt,
    start,
    pause,
    reset,
  };
}
