import { validateNumberArray } from './validation';

/**
 * Calculates a percentile of an array of numbers.
 *
 * Uses linear interpolation between the closest ranks: the percentile `p` of n
 * sorted values is at position `p / 100 * (n - 1)`, counted from 0. It is the
 * default method of NumPy, R (type 7) and Excel (PERCENTILE.INC), and
 * percentile 50 is the median.
 *
 * This function does not mutate the original array.
 *
 * @param values - Array of numbers to calculate the percentile for
 * @param percentile - Percentile to calculate, from 0 (minimum) to 100 (maximum)
 * @returns The percentile value
 * @throws {Error} If the array is empty
 * @throws {RangeError} If the percentile is not between 0 and 100
 * @throws {TypeError} If the array contains non-finite numbers (NaN or Infinity)
 * @throws {TypeError} If the percentile is not a number
 *
 * @example
 * ```typescript
 * getPercentile([15, 20, 35, 40, 50], 25); // Returns 20
 * getPercentile([15, 20, 35, 40, 50], 90); // Returns 46
 * ```
 */
export function getPercentile(
  values: Array<number>,
  percentile: number,
): number {
  validateNumberArray(values, 'percentile');
  if (typeof percentile !== 'number') {
    throw new TypeError('Percentile must be a number');
  }
  if (!(percentile >= 0 && percentile <= 100)) {
    throw new RangeError('Percentile must be between 0 and 100');
  }

  const sorted = [...values].sort((a, b) => a - b);
  // Multiplying first keeps the position exact for a whole percentile
  const position = (percentile * (sorted.length - 1)) / 100;
  const index = Math.floor(position);
  const weight = position - index;
  const low = sorted[index];
  if (weight === 0) {
    return low;
  }
  const high = sorted[index + 1];
  // Opposite signs: high - low can overflow
  if (low < 0 && high > 0) {
    return low * (1 - weight) + high * weight;
  }
  return low + (high - low) * weight;
}
