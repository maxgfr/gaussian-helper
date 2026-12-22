import { getMean } from './mean';
import { getScale } from './scale';
import { divideSum } from './sum';
import { validateNumberArray } from './validation';

/**
 * Computes the deviations from the mean and the variance of the values divided
 * by `scale`, a power of two that keeps the squares within the range of a double.
 */
export function getScaledMoments(
  values: Array<number>,
  sample: boolean,
  functionName: string,
): { scale: number; deviations: number[]; variance: number } {
  validateNumberArray(values, functionName);

  if (sample && values.length < 2) {
    throw new Error(
      `Sample ${functionName} requires at least 2 values (cannot divide by n-1 when n=1)`,
    );
  }

  const scale = getScale(values);

  // The mean of identical values can be off by a rounding error, which would
  // turn a zero deviation into a tiny non-zero one
  if (values.every((value) => value === values[0])) {
    return { scale, deviations: values.map(() => 0), variance: 0 };
  }

  const scaled = values.map((value) => value / scale);
  const mean = getMean(scaled);
  const rounded = scaled.map((value) => value - mean);
  // The computed mean is rounded: remove what is left of it. It matters for
  // values that are large compared to their spread, such as timestamps
  const residual = getMean(rounded);
  const deviations = rounded.map((deviation) => deviation - residual);

  const squares = deviations.map((deviation) => deviation * deviation);
  const divisor = sample ? values.length - 1 : values.length;
  return { scale, deviations, variance: divideSum(squares, divisor) };
}
