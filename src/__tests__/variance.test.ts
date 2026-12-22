import { getStandardDeviation } from '../standardDeviation';
import { getVariance } from '../variance';

describe('getVariance', () => {
  it('should divide by n by default and by n-1 for a sample', () => {
    expect(getVariance([1, 2, 3, 4, 5])).toBe(2);
    expect(getVariance([1, 2, 3, 4, 5], { sample: true })).toBe(2.5);
    expect(getVariance([1, 2, 3, 4, 5], {})).toBe(2);
  });

  it('should be the square of the standard deviation', () => {
    const values = [10, -5.5, 0, 5, -10, 3.25];
    expect(getVariance(values)).toBeCloseTo(
      getStandardDeviation(values) ** 2,
      10,
    );
  });

  it('should be 0 for one value or identical values', () => {
    expect(getVariance([42])).toBe(0);
    expect(getVariance([0.1, 0.1, 0.1])).toBe(0);
    expect(getVariance([0, 0])).toBe(0);
  });

  it('should stay accurate for values much larger than their spread', () => {
    // Exact variance 115/16, or 115/12 for a sample
    const timestamps = [0, 1, 3, 7].map((offset) => 1766361600000 + offset);
    expect(getVariance(timestamps)).toBeCloseTo(115 / 16, 12);
    expect(getVariance(timestamps, { sample: true })).toBeCloseTo(115 / 12, 12);
  });

  it('should handle the limits of a double', () => {
    expect(getVariance([1e150, -1e150])).toBeCloseTo(1e300, -287);
    expect(getVariance([1e200, -1e200])).toBe(Infinity);
    expect(getVariance([1e-200, -1e-200])).toBe(0);
  });

  it('should reject invalid inputs', () => {
    expect(() => getVariance([])).toThrow(
      'Cannot calculate variance of an empty array',
    );
    expect(() => getVariance([1, NaN])).toThrow(TypeError);
    expect(() => getVariance([1], { sample: true })).toThrow(
      'Cannot calculate sample variance with fewer than 2 values',
    );
  });
});
