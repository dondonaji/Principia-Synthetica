/**
 * Mathematical evaluation of Bessel Functions of the First Kind J_n(x)
 * Fundamental to the formal analysis of Chowning Frequency Modulation (FM) synthesis.
 * 
 * In FM synthesis:
 *   y(t) = A * sin(omega_c * t + beta * sin(omega_m * t))
 *        = A * sum_{n = -inf}^{inf} J_n(beta) * sin((omega_c + n * omega_m) * t)
 * 
 * Where:
 *   J_{-n}(x) = (-1)^n * J_n(x)
 */

export function besselJ0(x: number): number {
  const ax = Math.abs(x);
  if (ax < 3.75) {
    const y = (x / 3.75) * (x / 3.75);
    return 1.0 + y * (3.5156229 + y * (3.0899424 + y * (1.2067492 + y * (0.2659732 + y * (0.0360768 + y * 0.0045813)))));
  } else {
    const y = 3.75 / ax;
    const f0 = 0.79788456 + y * (-0.00000077 + y * (-0.0055274 + y * (0.00009512 + y * (0.00137237 + y * (-0.00072805 + y * 0.00014476)))));
    const theta0 = ax - 0.78539816 + y * (-0.04166397 + y * (-0.00003954 + y * (0.00262573 + y * (-0.00054125 + y * (-0.00029333 + y * 0.00013558)))));
    return (1.0 / Math.sqrt(ax)) * f0 * Math.cos(theta0);
  }
}

export function besselJ1(x: number): number {
  const ax = Math.abs(x);
  let ans: number;
  if (ax < 3.75) {
    const y = (x / 3.75) * (x / 3.75);
    ans = x * (0.5 + y * (0.87890594 + y * (0.51498869 + y * (0.15084934 + y * (0.02658733 + y * (0.00301532 + y * 0.00032487))))));
    return ans;
  } else {
    const y = 3.75 / ax;
    const f1 = 0.79788456 + y * (0.00000156 + y * (0.01659667 + y * (0.00017105 + y * (-0.00249511 + y * (0.00113653 + y * (-0.00020033))))));
    const theta1 = ax - 2.35619449 + y * (0.04166397 + y * (-0.00003954 + y * (-0.00262573 + y * (-0.00054125 + y * (0.00029333 + y * 0.00013558)))));
    ans = (1.0 / Math.sqrt(ax)) * f1 * Math.cos(theta1);
    return x < 0 ? -ans : ans;
  }
}

/**
 * Recurrence relation for n >= 2:
 * J_{n+1}(x) = (2n / x) * J_n(x) - J_{n-1}(x)
 * Uses Miller's algorithm for numerical stability when x is small relative to n.
 */
export function besselJn(n: number, x: number): number {
  if (n === 0) return besselJ0(x);
  if (n === 1) return besselJ1(x);
  if (n < 0) {
    const sign = n % 2 === 0 ? 1 : -1;
    return sign * besselJn(-n, x);
  }

  if (Math.abs(x) < 1e-12) return 0;

  // For small orders relative to argument, forward recurrence is fast and stable
  if (x > n) {
    let jprev = besselJ0(x);
    let jcurr = besselJ1(x);
    for (let k = 1; k < n; k++) {
      const jnext = ((2 * k) / x) * jcurr - jprev;
      jprev = jcurr;
      jcurr = jnext;
    }
    return jcurr;
  }

  // Miller's backward recurrence
  const M = 2 * (n + Math.floor(Math.sqrt(40 * n) + 10));
  let jnext = 0;
  let jcurr = 1e-30;
  let jnVal = 0;
  let sum = 0;

  for (let k = M; k > 0; k--) {
    const jprev = ((2 * k) / x) * jcurr - jnext;
    jnext = jcurr;
    jcurr = jprev;

    if (k === n) {
      jnVal = jnext;
    }
    if (k % 2 === 0) {
      sum += 2 * jcurr;
    }
  }

  sum += jcurr; // k=0 term
  return jnVal / sum;
}

/**
 * Calculates theoretical FM sidebands for Carrier fc, Modulator fm, and Modulation index beta.
 * Returns an array of sideband spikes: { freq: number, order: number, amplitude: number, powerDb: number }
 */
export function calculateFMSidebands(
  fc: number,
  fm: number,
  beta: number,
  maxOrder = 8,
  threshold = 0.005
) {
  const sidebands: Array<{
    order: number;
    freq: number;
    amplitude: number;
    powerDb: number;
  }> = [];

  for (let n = -maxOrder; n <= maxOrder; n++) {
    const jn = besselJn(Math.abs(n), beta);
    const amp = n < 0 && Math.abs(n) % 2 === 1 ? -jn : jn;
    const absAmp = Math.abs(amp);

    if (absAmp >= threshold) {
      const rawFreq = fc + n * fm;
      // In physical FM, negative frequencies reflect back into positive spectrum with 180° phase shift
      const foldedFreq = Math.abs(rawFreq);
      const db = 20 * Math.log10(Math.max(absAmp, 1e-4));

      sidebands.push({
        order: n,
        freq: foldedFreq,
        amplitude: amp,
        powerDb: db,
      });
    }
  }

  return sidebands.sort((a, b) => a.freq - b.freq);
}
