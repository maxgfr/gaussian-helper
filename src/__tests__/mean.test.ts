import { getMean } from '../mean';

const { MAX_VALUE, MIN_VALUE } = Number;

describe('getMean', () => {
  it('should calculate mean of positive numbers', () => {
    expect(getMean([10, 2, 3, 4, 5])).toBe(4.8);
  });

  it('should calculate mean of negative numbers', () => {
    expect(getMean([-5, -10, -15])).toBe(-10);
  });

  it('should calculate mean of mixed positive and negative numbers', () => {
    expect(getMean([10, -5, 0, 5, -10])).toBe(0);
  });

  it('should calculate mean of single element', () => {
    expect(getMean([42])).toBe(42);
  });

  it('should calculate mean of decimal numbers', () => {
    expect(getMean([1.5, 2.5, 3.5])).toBeCloseTo(2.5, 10);
  });

  it('should throw error for empty array', () => {
    expect(() => getMean([])).toThrow('Cannot calculate mean of an empty array');
  });

  it('should handle large arrays', () => {
    const largeArray = Array.from({ length: 10000 }, (_, i) => i + 1);
    expect(getMean(largeArray)).toBe(5000.5);
  });

  it('should throw TypeError for array containing NaN', () => {
    expect(() => getMean([1, NaN, 3])).toThrow(TypeError);
    expect(() => getMean([1, NaN, 3])).toThrow('non-finite numbers');
  });

  it('should throw TypeError for array containing Infinity', () => {
    expect(() => getMean([1, Infinity, 3])).toThrow(TypeError);
    expect(() => getMean([1, Infinity, 3])).toThrow('non-finite numbers');
  });

  it('should throw TypeError for array containing -Infinity', () => {
    expect(() => getMean([1, -Infinity, 3])).toThrow(TypeError);
  });

  it('should calculate mean of zeros', () => {
    expect(getMean([0, 0, 0])).toBe(0);
  });

  it('should not overflow or underflow with extreme values', () => {
    expect(getMean([Number.MAX_VALUE, Number.MAX_VALUE])).toBe(Number.MAX_VALUE);
    expect(getMean([1e308, 1e308, 1e308])).toBe(1e308);
    expect(getMean([Number.MIN_VALUE, Number.MIN_VALUE])).toBe(Number.MIN_VALUE);
  });

  it('should throw TypeError for sparse arrays', () => {
    expect(() => getMean(new Array(3))).toThrow(TypeError);
  });

  // Exact means, computed with Python rationals:
  //   from fractions import Fraction
  //   float(sum(map(Fraction, values)) / len(values))
  it.each([
    [[1e308, -1e308, 1e-20], 3.3333333333333333e-21],
    [[1e-20, 1e308, -1e308], 3.3333333333333333e-21],
    [[1e308, 1e308, -1e308, -1e308, 1e-20], 2e-21],
    [[-1e308, -1e308, 1e308, 1e308, 1e-20], 2e-21],
    [[-MAX_VALUE, -MAX_VALUE, MAX_VALUE, 1e-300], -4.4942328371557893e307],
    [[MAX_VALUE, MAX_VALUE, MAX_VALUE, -1e292], 1.3482698511467367e308],
    [[MAX_VALUE, MAX_VALUE, -MAX_VALUE, -MAX_VALUE, 8 * MIN_VALUE], 2 * MIN_VALUE],
    [[1e300, MIN_VALUE, -1e300, MIN_VALUE, MIN_VALUE, MIN_VALUE], MIN_VALUE],
    [[MIN_VALUE, 2 * MIN_VALUE, 4 * MIN_VALUE], 2 * MIN_VALUE],
    [[1e16, 1, -1e16, 1], 0.5],
  ])('should not lose small values in %j', (values, expected) => {
    expect(getMean(values)).toBe(expected);
  });

  it.each([1766361600123, 0.1, -1 / 3, 1e-310, 1e308, MAX_VALUE, -MAX_VALUE])(
    'should return %d for any number of identical values',
    (value) => {
      [2, 3, 10, 49, 100000].forEach((length) => {
        expect(getMean(new Array(length).fill(value))).toBe(value);
      });
    },
  );
});
