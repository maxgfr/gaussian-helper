const TWO_POW_1023 = Math.pow(2, 1023);

/**
 * Divides the sum of the values by `divisor`, without losing small values next
 * to large ones, nor overflowing before the division.
 *
 * The sum is kept exact until it is rounded at the end:
 * Shewchuk, J. R. (1997). Adaptive Precision Floating-Point Arithmetic and Fast
 * Robust Geometric Predicates. Discrete & Computational Geometry, 18, 305-363
 */
export function divideSum(values: Array<number>, divisor: number): number {
  // Numbers without common bits, from the smallest: their sum is the exact sum
  const partials: number[] = [];
  // What does not fit in the partials, as a number of times 2 ** 1024
  let overflows = 0;

  for (const value of values) {
    let sum = value;
    let count = 0;
    for (const partial of partials) {
      let large = sum;
      let small = partial;
      if (Math.abs(large) < Math.abs(small)) {
        [large, small] = [small, large];
      }
      sum = large + small;
      if (!Number.isFinite(sum)) {
        const sign = Math.sign(sum);
        overflows += sign;
        // Exact, and small enough for the next addition
        large = large - sign * TWO_POW_1023 - sign * TWO_POW_1023;
        if (Math.abs(large) < Math.abs(small)) {
          [large, small] = [small, large];
        }
        sum = large + small;
      }
      const error = small - (sum - large);
      if (error !== 0) {
        partials[count++] = error;
      }
    }
    partials.length = count;
    partials.push(sum);
  }

  if (overflows !== 0) {
    // The sum is above 2 ** 969: the bits lost by the smallest partials are far
    // below its precision
    const shift = Math.pow(2, 64);
    return (
      divideSum(
        [
          ...partials.map((partial) => partial / shift),
          overflows * Math.pow(2, 960),
        ],
        divisor,
      ) * shift
    );
  }
  return partials.reduce((sum, partial) => sum + partial, 0) / divisor;
}
