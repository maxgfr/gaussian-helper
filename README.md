# gaussian-helper

A robust, type-safe library for statistical calculations in TypeScript/JavaScript.

## Installation

```bash
npm install gaussian-helper
# or
yarn add gaussian-helper
```

## Quick Start

```typescript
import { getMean, getMedian, getStandardDeviation } from 'gaussian-helper';

const data = [10, 2, 3, 4, 5];

const mean = getMean(data); // 4.8
const median = getMedian(data); // 4
const std = getStandardDeviation([1, 2, 3, 4, 5]); // 1.414... (population)
const sampleStd = getStandardDeviation([1, 2, 3, 4, 5], { sample: true }); // 1.581... (sample)
```

## API Reference

### `getMean(array: number[]): number`

Calculates the arithmetic mean (average) of an array of numbers. The sum is exact until it is rounded at the end: small values are not lost next to large ones, and the mean of identical values is exactly that value.

**Parameters:**
- `array` - Array of numbers

**Returns:** The arithmetic mean

**Throws:**
- `Error` - If the array is empty
- `TypeError` - If the array contains NaN or Infinity

**Examples:**
```typescript
getMean([1, 2, 3, 4, 5]); // 3
getMean([10, 20, 30]); // 20
getMean([-5, 0, 5]); // 0
```

---

### `getMedian(values: number[]): number`

Calculates the median (middle value) of an array of numbers.

For odd-length arrays, returns the middle element. For even-length arrays, returns the average of the two middle elements.

**Important:** This function does **not** mutate the original array.

**Parameters:**
- `values` - Array of numbers

**Returns:** The median value

**Throws:**
- `Error` - If the array is empty
- `TypeError` - If the array contains NaN or Infinity

**Examples:**
```typescript
getMedian([1, 2, 3, 4, 5]); // 3 (middle value)
getMedian([1, 2, 3, 4]); // 2.5 (average of 2 and 3)
getMedian([5, 1, 3]); // 3 (automatically sorted)

// Original array is NOT modified
const data = [5, 2, 8];
getMedian(data); // 5
console.log(data); // [5, 2, 8] - unchanged
```

---

### `getStandardDeviation(values: number[], options?: StandardDeviationOptions): number`

Calculates the standard deviation of an array of numbers.

Standard deviation measures the amount of variation or dispersion in a dataset. A low standard deviation indicates values are close to the mean, while a high standard deviation indicates values are spread out.

**Parameters:**
- `values` - Array of numbers
- `options` - Configuration object (optional)
  - `sample` (boolean, default: `false`) - If `true`, calculates sample standard deviation (n-1). If `false`, calculates population standard deviation (n).

**Returns:** The standard deviation

**Throws:**
- `Error` - If the array is empty
- `Error` - If `sample: true` and array has fewer than 2 values
- `TypeError` - If the array contains NaN or Infinity

**Population vs Sample:**
- **Population** (default, divides by n): Use when your data represents the **entire** population
- **Sample** (divides by n-1): Use when your data is a **sample** from a larger population (Bessel's correction)

**Examples:**
```typescript
// Population standard deviation (default)
getStandardDeviation([1, 2, 3, 4, 5]); // ~1.414

// Sample standard deviation (with Bessel's correction)
getStandardDeviation([1, 2, 3, 4, 5], { sample: true }); // ~1.581

// All identical values = zero deviation
getStandardDeviation([5, 5, 5, 5]); // 0

// Large variance
getStandardDeviation([1, 100, 1000]); // ~449.42
```

---

### `getVariance(values: number[], options?: StandardDeviationOptions): number`

Calculates the variance, the square of the standard deviation. Takes the same options as `getStandardDeviation`: **population** variance by default (divides by n), **sample** variance with `{ sample: true }` (divides by n-1).

**Throws:** the same errors as `getStandardDeviation`

```typescript
getVariance([1, 2, 3, 4, 5]); // 2
getVariance([1, 2, 3, 4, 5], { sample: true }); // 2.5
```

---

### `getZScores(values: number[], options?: StandardDeviationOptions): number[]`

Calculates the z-score of every value: its distance to the mean, in standard deviations. Uses the **population** standard deviation by default, or the **sample** one with `{ sample: true }`.

**Throws:** the same errors as `getStandardDeviation`, and an `Error` if all values are identical

```typescript
getZScores([2, 4, 4, 4, 5, 5, 7, 9]); // [-1.5, -0.5, -0.5, -0.5, 0, 0, 1, 2]
```

---

### `getPercentile(values: number[], percentile: number): number`

Calculates a percentile, from 0 (minimum) to 100 (maximum), with **linear interpolation between the closest ranks**: the position in the n sorted values is `percentile / 100 * (n - 1)`, counted from 0. It is the default method of NumPy, R (type 7) and Excel (`PERCENTILE.INC`). Percentile 50 is the median.

**Throws:** `Error` if the array is empty, `TypeError` if it contains NaN or Infinity or if the percentile is not a number, `RangeError` if the percentile is not between 0 and 100

```typescript
getPercentile([15, 20, 35, 40, 50], 25); // 20
getPercentile([15, 20, 35, 40, 50], 90); // 46
```

---

### Normal distribution

- `getNormalPdf(x, mean = 0, standardDeviation = 1)` - Density at `x`
- `getNormalCdf(x, mean = 0, standardDeviation = 1)` - Probability of a value lower than or equal to `x`
- `getNormalQuantile(probability, mean = 0, standardDeviation = 1)` - Inverse of the CDF: the value that is not exceeded with this probability (`-Infinity` for 0, `Infinity` for 1)

**Throws:** `TypeError` if `x` or the probability is not a number, if `x` is NaN or if the mean is not finite, `RangeError` if the standard deviation is not positive and finite or the probability is not between 0 and 1

```typescript
import { getNormalPdf, getNormalCdf, getNormalQuantile } from 'gaussian-helper';

// IQ scores: mean 100, standard deviation 15
getNormalPdf(100, 100, 15).toFixed(4); // '0.0266'
getNormalCdf(130, 100, 15).toFixed(4); // '0.9772': 97.72% of people score 130 or less
getNormalQuantile(0.9, 100, 15).toFixed(1); // '119.2': 90% of people score less
```

**Accuracy** (standard distribution, checked against 50-digit values): the relative error is below 1e-15 for the PDF and the quantile, and 1e-14 for the CDF, including the lower tail down to about 1e-300. `1 - getNormalCdf(x)` loses this precision when it is close to 0: use the symmetry of the distribution instead, `getNormalCdf(-x, -mean, standardDeviation)`.

## Features

- ✅ **Immutable operations** - Never modifies input arrays
- ✅ **Robust validation** - Detects and rejects NaN, Infinity, and empty arrays
- ✅ **Overflow protection** - Safe handling of very large numbers
- ✅ **Full TypeScript support** - Complete type definitions and JSDoc
- ✅ **Zero dependencies** - Lightweight and secure
- ✅ **100% test coverage**
- ✅ **Population & Sample modes** - Flexible standard deviation calculation

## Error Handling

All functions throw descriptive errors for invalid inputs:

```typescript
// Empty arrays
getMean([]); // Error: Cannot calculate mean of an empty array

// Non-finite numbers
getMean([1, NaN, 3]); // TypeError: Array contains non-finite numbers (NaN or Infinity)
getMean([1, Infinity, 3]); // TypeError: Array contains non-finite numbers (NaN or Infinity)

// Sample std with insufficient data
getStandardDeviation([42], { sample: true });
// Error: Sample standard deviation requires at least 2 values (cannot divide by n-1 when n=1)
```

## TypeScript Support

This library is written in TypeScript and includes full type definitions:

```typescript
import {
  getMean,
  getMedian,
  getStandardDeviation,
  type StandardDeviationOptions
} from 'gaussian-helper';

const data: number[] = [1, 2, 3, 4, 5];
const mean: number = getMean(data);
const options: StandardDeviationOptions = { sample: true };
```

## License

MIT
