/**
 * Calculates the probability density function (PDF) of the normal distribution:
 * the height of the bell curve at `x`.
 *
 * The relative error is below 1e-15 for a result above 1e-307.
 *
 * @param x - Where to evaluate the density
 * @param mean - Mean of the distribution (default: 0)
 * @param standardDeviation - Standard deviation of the distribution (default: 1)
 * @returns The density at x
 * @throws {TypeError} If x is NaN or the mean is not finite
 * @throws {RangeError} If the standard deviation is not a positive finite number
 *
 * @example
 * ```typescript
 * getNormalPdf(0); // Returns ~0.3989
 * getNormalPdf(110, 100, 15); // Returns ~0.0213
 * ```
 */
export function getNormalPdf(
  x: number,
  mean = 0,
  standardDeviation = 1,
): number {
  return getDensity(standardize(x, mean, standardDeviation), standardDeviation);
}

/**
 * Calculates the cumulative distribution function (CDF) of the normal
 * distribution: the probability of a value lower than or equal to `x`.
 *
 * The relative error is below 1e-14, lower tail included, for a result above
 * 1e-307. For the upper tail, the probability of a value above `x`, prefer
 * `getNormalCdf(-x, -mean, standardDeviation)` to `1 - getNormalCdf(x)`, which
 * loses its precision when it is close to 0.
 *
 * @param x - Upper bound of the values
 * @param mean - Mean of the distribution (default: 0)
 * @param standardDeviation - Standard deviation of the distribution (default: 1)
 * @returns The probability, from 0 to 1
 * @throws {TypeError} If x is NaN or the mean is not finite
 * @throws {RangeError} If the standard deviation is not a positive finite number
 *
 * @example
 * ```typescript
 * getNormalCdf(0); // Returns 0.5
 * getNormalCdf(1.96); // Returns ~0.975
 * getNormalCdf(115, 100, 15); // Returns ~0.8413
 * ```
 */
export function getNormalCdf(
  x: number,
  mean = 0,
  standardDeviation = 1,
): number {
  const z = standardize(x, mean, standardDeviation);

  if (Math.abs(z) < 1.5) {
    // Power series around the mean: z + z^3/3 + z^5/(3*5) + ...
    let term = z;
    let sum = z;
    for (let n = 3; Math.abs(term) > Math.abs(sum) * Number.EPSILON; n += 2) {
      term *= (z * z) / n;
      sum += term;
    }
    return 0.5 + getDensity(z) * sum;
  }

  // Continued fraction of the tail: 1/(t + 1/(t + 2/(t + 3/(t + ...))))
  // It converges faster as t grows: 200 terms are enough for a double from 1.5
  const t = Math.abs(z);
  let denominator = t;
  for (let n = 200; n > 0; n--) {
    denominator = t + n / denominator;
  }
  const tail = getDensity(t) / denominator;
  return z < 0 ? tail : 1 - tail;
}

/**
 * Calculates the quantile function of the normal distribution, the inverse of
 * {@link getNormalCdf}: the value that a normal variable stays below with the
 * given probability.
 *
 * The relative error is below 1e-15 for the standard distribution.
 *
 * @param probability - Probability from 0 (returns -Infinity) to 1 (returns Infinity)
 * @param mean - Mean of the distribution (default: 0)
 * @param standardDeviation - Standard deviation of the distribution (default: 1)
 * @returns The value at this probability
 * @throws {TypeError} If the probability is not a number or the mean is not finite
 * @throws {RangeError} If the probability is not between 0 and 1
 * @throws {RangeError} If the standard deviation is not a positive finite number
 *
 * @example
 * ```typescript
 * getNormalQuantile(0.975); // Returns ~1.96
 * getNormalQuantile(0.9, 100, 15); // Returns ~119.22
 * ```
 */
export function getNormalQuantile(
  probability: number,
  mean = 0,
  standardDeviation = 1,
): number {
  validateDistribution(mean, standardDeviation);
  if (typeof probability !== 'number') {
    throw new TypeError('Probability must be a number');
  }
  if (!(probability >= 0 && probability <= 1)) {
    throw new RangeError('Probability must be between 0 and 1');
  }
  const z = getStandardQuantile(probability);
  const quantile = mean + standardDeviation * z;
  // Halving everything keeps a distance beyond the range of a double finite
  return Number.isFinite(quantile)
    ? quantile
    : (mean / 2 + (standardDeviation / 2) * z) * 2;
}

function validateDistribution(mean: number, standardDeviation: number): void {
  if (!Number.isFinite(mean)) {
    throw new TypeError('Mean must be a finite number');
  }
  if (!(Number.isFinite(standardDeviation) && standardDeviation > 0)) {
    throw new RangeError('Standard deviation must be a positive finite number');
  }
}

function standardize(
  x: number,
  mean: number,
  standardDeviation: number,
): number {
  validateDistribution(mean, standardDeviation);
  if (typeof x !== 'number' || Number.isNaN(x)) {
    throw new TypeError('x must be a number');
  }
  const distance = x - mean;
  // Halving everything keeps a distance beyond the range of a double finite
  return Number.isFinite(distance)
    ? distance / standardDeviation
    : (x / 2 - mean / 2) / (standardDeviation / 2);
}

// Density at a distance of z standard deviations from the mean
function getDensity(z: number, standardDeviation = 1): number {
  // Also avoids Infinity - Infinity below: from |z| = 55, the density is 0 even
  // with the smallest standard deviation
  if (Math.abs(z) > 55) {
    return 0;
  }
  // exp() amplifies the rounding of a large z * z: split it into a part that is
  // exact, the square of a multiple of 1/16, and a small one
  const rounded = Math.round(z * 16) / 16;
  const exponent = (rounded * rounded) / 2;
  // exp() underflows from -708, which a small standard deviation can compensate:
  // apply what is beyond 700 last. It is 0, and has no effect, up to |z| = 37
  const head = Math.min(exponent, 700);
  const remainder = Math.exp((head - exponent) / 2);
  return (
    ((Math.exp(-head) * Math.exp((-(z - rounded) * (z + rounded)) / 2)) /
      Math.sqrt(2 * Math.PI) /
      standardDeviation) *
    remainder *
    remainder
  );
}

// Coefficients of the rational approximations, from the highest degree
const CENTRAL: Rational = [
  [
    2509.0809287301227, 33430.57558358813, 67265.7709270087, 45921.95393154987,
    13731.69376550946, 1971.5909503065513, 133.14166789178438,
    3.3871328727963665,
  ],
  [
    5226.495278852854, 28729.085735721943, 39307.89580009271,
    21213.794301586597, 5394.196021424751, 687.1870074920579, 42.31333070160091,
    1,
  ],
];
const TAIL: Rational = [
  [
    0.0007745450142783414, 0.022723844989269184, 0.2417807251774506,
    1.2704582524523684, 3.6478483247632045, 5.769497221460691,
    4.630337846156546, 1.4234371107496835,
  ],
  [
    1.0507500716444169e-9, 0.0005475938084995345, 0.015198666563616457,
    0.14810397642748008, 0.6897673349851, 1.6763848301838038, 2.053191626637759,
    1,
  ],
];
const FAR_TAIL: Rational = [
  [
    2.0103343992922881e-7, 0.000027115555687434876, 0.0012426609473880784,
    0.026532189526576124, 0.29656057182850487, 1.7848265399172913,
    5.463784911164114, 6.657904643501103,
  ],
  [
    2.0442631033899397e-15, 1.421511758316446e-7, 0.000018463183175100548,
    0.0007868691311456133, 0.014875361290850615, 0.1369298809227358,
    0.599832206555888, 1,
  ],
];
type Rational = [numerator: number[], denominator: number[]];

function evaluate([numerator, denominator]: Rational, r: number): number {
  const horner = (coefficients: number[]) =>
    coefficients.reduce((sum, coefficient) => sum * r + coefficient, 0);
  return horner(numerator) / horner(denominator);
}

// Wichura, M. J. (1988). Algorithm AS 241: The Percentage Points of the Normal
// Distribution. Applied Statistics, 37(3), 477-484
function getStandardQuantile(probability: number): number {
  const q = probability - 0.5;
  if (Math.abs(q) <= 0.425) {
    return q * evaluate(CENTRAL, 0.180625 - q * q);
  }

  const tail = q < 0 ? probability : 1 - probability;
  if (tail === 0) {
    return q < 0 ? -Infinity : Infinity;
  }
  const r = Math.sqrt(-Math.log(tail));
  const distance = r <= 5 ? evaluate(TAIL, r - 1.6) : evaluate(FAR_TAIL, r - 5);
  return q < 0 ? -distance : distance;
}
