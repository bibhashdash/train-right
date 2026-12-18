export type TimedSample = {
  value: number;
  at: number;
};

export function addToWindow(
  samples: readonly TimedSample[],
  sample: TimedSample,
  windowMs: number
): TimedSample[] {
  return [...samples, sample].filter(({ at }) => sample.at - at < windowMs);
}

export function averageOf(samples: readonly TimedSample[]): number | null {
  if (samples.length === 0) return null;
  return samples.reduce((total, { value }) => total + value, 0) / samples.length;
}
