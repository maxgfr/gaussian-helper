import { getScaledMoments } from './moments';
import type { StandardDeviationOptions } from './standardDeviation';

/**
 * Calculates the variance of an array of numbers: the mean of the squared
 * deviations from the mean, which is the square of the standard deviation.
 *
 * By default, calculates the **population variance** (divides by n).
 * Set `options.sample = true` to calculate the **sample variance** (divides by n-1).
 *
 * The result is `Infinity` or 0 when the variance itself is out of the range of
 * a double (values around 1e155 and above, or a spread around 1e-162 and below).
 *
 * @param values - Array of numbers to calculate the variance for
 * @param options - Same options as `getStandardDeviation`
 * @returns The variance
 * @throws {Error} If the array is empty
 * @throws {Error} If sample=true and array has fewer than 2 values
 * @throws {TypeError} If the array contains non-finite numbers (NaN or Infinity)
 *
 * @example
 * ```typescript
 * getVariance([1, 2, 3, 4, 5]); // Returns 2
 * getVariance([1, 2, 3, 4, 5], { sample: true }); // Returns 2.5
 * ```
 */
export function getVariance(
  values: Array<number>,
  options: StandardDeviationOptions = {},
): number {
  const { sample = false } = options;
  const { variance, scale } = getScaledMoments(values, sample, 'variance');
  return variance * scale * scale;
}
