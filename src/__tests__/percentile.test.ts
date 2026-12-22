import { getMedian } from '../median';
import { getPercentile } from '../percentile';

describe('getPercentile', () => {
  // Expected values computed with NumPy (numpy.percentile)
  it.each([
    [0, 15],
    [5, 16],
    [25, 20],
    [30, 23],
    [40, 29],
    [50, 35],
    [75, 40],
    [90, 46],
    [99.9, 49.96],
    [100, 50],
  ])('should interpolate percentile %d', (percentile, expected) => {
    const values = [50, 15, 40, 20, 35];
    expect(getPercentile(values, percentile)).toBeCloseTo(expected, 12);
    expect(values).toEqual([50, 15, 40, 20, 35]);
  });

  it('should return the exact value at a whole position', () => {
    // 7 / 100 * 100 is 7.000000000000001 in floating point
    const values = Array.from({ length: 101 }, (_, i) => i * 10);
    for (let percentile = 0; percentile <= 100; percentile++) {
      expect(getPercentile(values, percentile)).toBe(percentile * 10);
    }
  });

  it('should equal the median at 50', () => {
    [
      [1, 2, 3, 4],
      [5, 1, 3],
      [-3, 8],
      [0.1, 0.7],
    ].forEach((values) => {
      expect(getPercentile(values, 50)).toBe(getMedian(values));
    });
  });

  it('should handle one value, ties and very large values', () => {
    expect(getPercentile([42], 37)).toBe(42);
    expect(getPercentile([3, 3, 3, 3], 37)).toBe(3);
    expect(getPercentile([-Number.MAX_VALUE, Number.MAX_VALUE], 50)).toBe(0);
    expect(getPercentile([Number.MAX_VALUE, Number.MAX_VALUE], 50)).toBe(
      Number.MAX_VALUE,
    );
  });

  it('should reject invalid inputs', () => {
    expect(() => getPercentile([], 50)).toThrow(
      'Cannot calculate percentile of an empty array',
    );
    expect(() => getPercentile([1, NaN], 50)).toThrow(TypeError);
    [-1, 101, NaN].forEach((percentile) => {
      expect(() => getPercentile([1, 2], percentile)).toThrow(
        'Percentile must be between 0 and 100',
      );
    });
  });

  // JavaScript converts null to 0, true to 1 and '50' to 50
  it.each([[null], [true], ['50'], [[50]], [undefined]])(
    'should reject %j, which is not a number',
    (percentile) => {
      expect(() =>
        getPercentile([10, 20], percentile as unknown as number),
      ).toThrow(new TypeError('Percentile must be a number'));
    },
  );
});
