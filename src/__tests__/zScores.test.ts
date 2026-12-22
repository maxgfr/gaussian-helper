import { getZScores } from '../zScores';

const expectClose = (actual: number[], expected: number[]): void => {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 12));
};

describe('getZScores', () => {
  it('should standardize the values in their order', () => {
    // Mean 5, population standard deviation 2
    const values = [9, 2, 4, 4, 4, 5, 5, 7];
    expect(getZScores(values)).toEqual([2, -1.5, -0.5, -0.5, -0.5, 0, 0, 1]);
    expect(values).toEqual([9, 2, 4, 4, 4, 5, 5, 7]);
  });

  it('should use the sample standard deviation on request', () => {
    const [low, , , , high] = getZScores([1, 2, 3, 4, 5], { sample: true });
    expect(low).toBeCloseTo(-2 / Math.sqrt(2.5), 12);
    expect(high).toBeCloseTo(2 / Math.sqrt(2.5), 12);
  });

  it('should handle large and small values', () => {
    const { MAX_VALUE } = Number;
    const expected = [Math.SQRT1_2, Math.SQRT1_2, -Math.SQRT2];
    expectClose(getZScores([MAX_VALUE, MAX_VALUE, -MAX_VALUE]), expected);
    expectClose(getZScores([1e-200, 1e-200, -1e-200]), expected);
    expectClose(
      getZScores([1766361600002, 1766361600002, 1766361600000]),
      expected,
    );
  });

  it('should reject values without deviation', () => {
    expect(() => getZScores([0.1, 0.1, 0.1])).toThrow(
      'Cannot calculate z-scores of identical values',
    );
    expect(() => getZScores([42])).toThrow('the standard deviation is 0');
  });

  it('should reject invalid inputs', () => {
    expect(() => getZScores([])).toThrow(
      'Cannot calculate z-scores of an empty array',
    );
    expect(() => getZScores([1, Infinity])).toThrow(TypeError);
    expect(() => getZScores([1], { sample: true })).toThrow(
      'Cannot calculate sample z-scores with fewer than 2 values',
    );
  });
});
