import { getNormalCdf, getNormalPdf, getNormalQuantile } from '../normal';

const relativeError = (actual: number, expected: number): number =>
  Math.abs(actual / expected - 1);

// Expected values computed with 50 digits (mpmath)
describe('getNormalPdf', () => {
  it.each([
    [0, 0.3989422804014327],
    [1, 0.24197072451914334],
    [-2.5, 0.017528300493568537],
    [10, 7.694598626706419e-23],
    [37, 2.1200065515246056e-298],
  ])('should be accurate at %d', (x, expected) => {
    expect(relativeError(getNormalPdf(x), expected)).toBeLessThan(1e-15);
    expect(getNormalPdf(-x)).toBe(getNormalPdf(x));
  });

  it('should use the mean and the standard deviation', () => {
    expect(getNormalPdf(110, 100, 15)).toBeCloseTo(0.02129653370149015, 15);
  });

  it('should be 0 far from the mean', () => {
    expect(getNormalPdf(1e200)).toBe(0);
    expect(getNormalPdf(-Infinity)).toBe(0);
  });
});

describe('getNormalCdf', () => {
  it.each([
    [-37, 5.725571222524577e-300],
    [-20, 2.7536241186062337e-89],
    [-10, 7.619853024160525e-24],
    [-5, 2.866515718791939e-7],
    [-3, 0.0013498980316300946],
    [-2, 0.02275013194817921],
    [-1.96, 0.024997895148220435],
    [-1, 0.15865525393145705],
    [-1e-10, 0.49999999996010575],
    [0, 0.5],
    [0.5, 0.6914624612740131],
    [1, 0.8413447460685429],
    [1.96, 0.9750021048517795],
    [2, 0.9772498680518208],
    [3, 0.9986501019683699],
    [8, 0.9999999999999993],
  ])('should be accurate at %d', (x, expected) => {
    expect(relativeError(getNormalCdf(x), expected)).toBeLessThan(1e-14);
  });

  it('should use the mean and the standard deviation', () => {
    expect(getNormalCdf(115, 100, 15)).toBe(getNormalCdf(1));
    expect(getNormalCdf(85, 100, 15)).toBe(getNormalCdf(-1));
  });

  it('should handle extreme values', () => {
    expect(getNormalCdf(-Infinity)).toBe(0);
    expect(getNormalCdf(Infinity)).toBe(1);
    expect(getNormalCdf(-1e300)).toBe(0);
    expect(getNormalCdf(1e300)).toBe(1);
    // The distance to the mean is 2 standard deviations and overflows
    expect(getNormalCdf(1e308, -1e308, 1e308)).toBe(getNormalCdf(2));
  });
});

describe('getNormalQuantile', () => {
  it.each([
    [1e-300, -37.0470962993612],
    [1e-100, -21.273453560965326],
    [1e-20, -9.262340089798407],
    [1e-10, -6.361340902404057],
    [0.001, -3.0902323061678136],
    [0.025, -1.9599639845400543],
    [0.05, -1.6448536269514726],
    [0.25, -0.6744897501960817],
    [0.9, 1.2815515655446006],
    [0.975, 1.9599639845400538],
    [0.999, 3.090232306167813],
  ])('should be accurate at %d', (probability, expected) => {
    expect(
      relativeError(getNormalQuantile(probability), expected),
    ).toBeLessThan(1e-14);
  });

  it('should use the mean and the standard deviation', () => {
    expect(getNormalQuantile(0.9, 100, 15)).toBeCloseTo(119.22327348316901, 12);
    expect(getNormalQuantile(0.5, 100, 15)).toBe(100);
  });

  it('should be infinite at 0 and 1', () => {
    expect(getNormalQuantile(0)).toBe(-Infinity);
    expect(getNormalQuantile(1)).toBe(Infinity);
  });

  it('should be the inverse of the CDF', () => {
    for (let x = -37; x < 3; x += 0.37) {
      expect(getNormalQuantile(getNormalCdf(x))).toBeCloseTo(x, 12);
    }
  });

  it('should reject probabilities outside 0 and 1', () => {
    [-0.1, 1.1, NaN].forEach((probability) => {
      expect(() => getNormalQuantile(probability)).toThrow(
        'Probability must be between 0 and 1',
      );
    });
  });
});

describe('normal distribution parameters', () => {
  it.each([
    ['getNormalPdf', getNormalPdf],
    ['getNormalCdf', getNormalCdf],
    ['getNormalQuantile', getNormalQuantile],
  ])('%s should reject an invalid distribution', (_, calculate) => {
    expect(() => calculate(0.5, NaN)).toThrow('Mean must be a finite number');
    expect(() => calculate(0.5, Infinity)).toThrow(TypeError);
    [0, -1, NaN, Infinity].forEach((standardDeviation) => {
      expect(() => calculate(0.5, 0, standardDeviation)).toThrow(
        'Standard deviation must be a positive finite number',
      );
    });
  });

  it('should reject NaN', () => {
    expect(() => getNormalPdf(NaN)).toThrow('x must be a number');
    expect(() => getNormalCdf(NaN)).toThrow(TypeError);
  });
});
