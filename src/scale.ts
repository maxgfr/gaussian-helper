/**
 * Returns a power of two close to the largest magnitude in the array (1 if all
 * values are zero).
 *
 * Dividing by it keeps sums and squares within the range of a double. Being a
 * power of two, it only changes exponents, so it does not add rounding.
 */
export function getScale(values: Array<number>): number {
  const largest = values.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  if (largest === 0) {
    return 1;
  }
  // 2 ** 1023 is the largest power of two and 2 ** -1022 the smallest normal one
  return Math.pow(2, Math.max(-1022, Math.min(1023, Math.floor(Math.log2(largest)))));
}
