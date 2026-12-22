import { getStandardDeviation } from '../standardDeviation';

describe('getStandardDeviation', () => {
  it('should calculate standard deviation of consecutive numbers', () => {
    expect(getStandardDeviation([1, 2, 3, 4, 5])).toBeCloseTo(1.4142135623730951, 10);
  });

  it('should calculate standard deviation of identical numbers', () => {
    expect(getStandardDeviation([5, 5, 5, 5, 5])).toBe(0);
  });

  it('should calculate standard deviation of single element', () => {
    expect(getStandardDeviation([42])).toBe(0);
  });

  it('should calculate standard deviation of negative numbers', () => {
    const result = getStandardDeviation([-5, -10, -15]);
    expect(result).toBeCloseTo(4.082482904638631, 10);
  });

  it('should calculate standard deviation of mixed numbers', () => {
    const result = getStandardDeviation([10, -5, 0, 5, -10]);
    expect(result).toBeCloseTo(7.0710678118654755, 10);
  });

  it('should throw error for empty array', () => {
    expect(() => getStandardDeviation([])).toThrow('Cannot calculate standard deviation of an empty array');
  });

  it('should handle decimal numbers', () => {
    const result = getStandardDeviation([1.5, 2.5, 3.5, 4.5, 5.5]);
    expect(result).toBeCloseTo(1.4142135623730951, 10);
  });

  it('should handle large variance', () => {
    const result = getStandardDeviation([1, 100, 1000]);
    expect(result).toBeCloseTo(449.41962573968664, 10);
  });

  it('should throw TypeError for array containing NaN', () => {
    expect(() => getStandardDeviation([1, NaN, 3])).toThrow(TypeError);
    expect(() => getStandardDeviation([1, NaN, 3])).toThrow('non-finite numbers');
  });

  it('should throw TypeError for array containing Infinity', () => {
    expect(() => getStandardDeviation([1, Infinity, 3])).toThrow(TypeError);
  });

  it('should return exactly 0 for identical decimal values', () => {
    expect(getStandardDeviation([0.1, 0.1, 0.1])).toBe(0);
    expect(getStandardDeviation([0.1, 0.1, 0.1], { sample: true })).toBe(0);
  });

  it('should not overflow or underflow with extreme values', () => {
    expect(getStandardDeviation([1e200, -1e200])).toBe(1e200);
    expect(getStandardDeviation([1e-200, -1e-200])).toBe(1e-200);
    expect(getStandardDeviation([Number.MAX_VALUE, -Number.MAX_VALUE])).toBe(Number.MAX_VALUE);
  });

  it('should stay accurate for values much larger than their spread', () => {
    // The subtraction is exact, so both arrays have the same deviation
    const timestamps = Array.from({ length: 1000 }, (_, i) => 1766361600000 + i / 1000);
    const offsets = timestamps.map((timestamp) => timestamp - 1766361600000);
    expect(getStandardDeviation(timestamps)).toBeCloseTo(getStandardDeviation(offsets), 12);
    expect(getStandardDeviation(timestamps, { sample: true })).toBeCloseTo(
      getStandardDeviation(offsets, { sample: true }),
      12
    );
  });

  it('should handle large values around a small mean', () => {
    // Exact values, computed with Python: fractions.Fraction for the variance,
    // decimal.Decimal(variance).sqrt() with 50 digits for the deviation
    const relativeError = (actual: number, expected: number) =>
      Math.abs(actual / expected - 1);
    const values = [1e16, 1, -1e16, 1, 3];
    expect(relativeError(getStandardDeviation(values), 6324555320336759)).toBeLessThan(5e-16);
    const large = [1e308, 1e-20, -1e308].map((value) => value * 1.5);
    expect(relativeError(getStandardDeviation(large), 1.224744871391589e308)).toBeLessThan(5e-16);
  });

  it('should not accumulate rounding errors over many values', () => {
    // 0.1 and 0.3 are 0.2 apart, so the exact deviation is half their distance
    const values = Array.from({ length: 100000 }, (_, i) => (i % 2 ? 0.1 : 0.3));
    expect(Math.abs(getStandardDeviation(values) / 0.1 - 1)).toBeLessThan(5e-16);
  });

  describe('Population vs Sample standard deviation', () => {
    it('should calculate population std by default (divides by n)', () => {
      const result = getStandardDeviation([1, 2, 3, 4, 5]);
      expect(result).toBeCloseTo(1.4142135623730951, 10);
    });

    it('should calculate population std when sample=false', () => {
      const result = getStandardDeviation([1, 2, 3, 4, 5], { sample: false });
      expect(result).toBeCloseTo(1.4142135623730951, 10);
    });

    it('should calculate sample std when sample=true (divides by n-1)', () => {
      const result = getStandardDeviation([1, 2, 3, 4, 5], { sample: true });
      expect(result).toBeCloseTo(1.5811388300841898, 10);
    });

    it('should throw error for single value with sample=true', () => {
      expect(() => getStandardDeviation([42], { sample: true })).toThrow(
        'Sample standard deviation requires at least 2 values'
      );
    });

    it('should handle single value with sample=false', () => {
      expect(getStandardDeviation([42], { sample: false })).toBe(0);
    });

    it('should calculate sample std correctly for small dataset', () => {
      const result = getStandardDeviation([2, 4], { sample: true });
      // Mean = 3, variance = ((2-3)^2 + (4-3)^2) / (2-1) = (1 + 1) / 1 = 2
      // std = sqrt(2) ≈ 1.414
      expect(result).toBeCloseTo(1.4142135623730951, 10);
    });
  });
});
