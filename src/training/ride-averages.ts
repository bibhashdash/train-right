export type RunningMean = {
  total: number;
  count: number;
};

export const EMPTY_MEAN: RunningMean = { total: 0, count: 0 };

export function addSample(mean: RunningMean, value: number | null | undefined): RunningMean {
  if (value == null) return mean;
  return { total: mean.total + value, count: mean.count + 1 };
}

export const meanOf = ({ total, count }: RunningMean): number | null =>
  count === 0 ? null : total / count;
