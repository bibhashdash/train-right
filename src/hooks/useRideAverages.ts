import { useEffect, useRef, useState } from 'react';

import { addSample, EMPTY_MEAN, meanOf } from '@/training/ride-averages';

const SAMPLE_INTERVAL_MS = 1000;

const EMPTY_RIDE_MEANS = { power: EMPTY_MEAN, heartRate: EMPTY_MEAN };

export function useRideAverages(
  isRunning: boolean,
  power: number | null | undefined,
  heartRate: number | null | undefined
) {
  const [means, setMeans] = useState(EMPTY_RIDE_MEANS);
  const latest = useRef({ power, heartRate });

  useEffect(() => {
    latest.current = { power, heartRate };
  }, [power, heartRate]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const { power: currentPower, heartRate: currentHeartRate } = latest.current;
      setMeans((current) => ({
        power: addSample(current.power, currentPower),
        heartRate: addSample(current.heartRate, currentHeartRate),
      }));
    }, SAMPLE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isRunning]);

  const reset = () => setMeans(EMPTY_RIDE_MEANS);

  return {
    averagePower: meanOf(means.power),
    averageHeartRate: meanOf(means.heartRate),
    reset,
  };
}
