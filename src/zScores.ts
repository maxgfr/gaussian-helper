import { getScaledMoments } from './moments';
import type { StandardDeviationOptions } from './standardDeviation';

/**
 * Calculates the z-score of every value: its distance to the mean of the array,
 * in standard deviations.
 *
 * By default, uses the **population standard deviation** (divides by n).
 * Set `options.sample = true` to use the **sample standard deviation** (divides by n-1).
 *
 * This function does not mutate the original array.
 *
 * @param values - Array of numbers to standardize
 * @param options - Same options as `getStandardDeviation`
 * @returns The z-scores, in the order of the values
 * @throws {Error} If the array is empty
 * @throws {Error} If all values are identical (the standard deviation is 0)
 * @throws {Error} If sample=true and array has fewer than 2 values
 * @throws {TypeError} If the array contains non-finite numbers (NaN or Infinity)
 *
 * @example
 * ```typescript
 * getZScores([2, 4, 4, 4, 5, 5, 7, 9]); // Returns [-1.5, -0.5, -0.5, -0.5, 0, 0, 1, 2]
 * ```
 */
export function getZScores(
  values: Array<number>,
  options: StandardDeviationOptions = {},
): number[] {
  const { sample = false } = options;
  const { deviations, variance } = getScaledMoments(values, sample, 'z-scores');
  if (variance === 0) {
    throw new Error(
      'Cannot calculate z-scores of identical values (the standard deviation is 0)',
    );
  }
  const standardDeviation = Math.sqrt(variance);
  return deviations.map((deviation) => deviation / standardDeviation);
}
