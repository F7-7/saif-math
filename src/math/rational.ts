/**
 * Exact rational arithmetic on BigInt.
 * Every value is kept as a reduced fraction n/d with d > 0, so results such as
 * 0.1 + 0.2 or 1/3 are exact: no floating-point drift can reach a student.
 */

const abs = (a: bigint) => (a < 0n ? -a : a);

function gcd(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  return a;
}

export class Rational {
  readonly n: bigint;
  readonly d: bigint;

  private constructor(n: bigint, d: bigint) {
    if (d === 0n) throw new RangeError('Division by zero');
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d) || 1n;
    this.n = n / g;
    this.d = d / g;
  }

  static of(n: bigint | number, d: bigint | number = 1n): Rational {
    if (typeof n === 'number') {
      if (!Number.isInteger(n)) {
        const parsed = Rational.parse(String(n));
        if (!parsed) throw new RangeError(`Not a finite number: ${n}`);
        return d === 1n || d === 1 ? parsed : parsed.div(Rational.of(d));
      }
      n = BigInt(n);
    }
    if (typeof d === 'number') d = BigInt(d);
    return new Rational(n, d);
  }

  static readonly ZERO = new Rational(0n, 1n);
  static readonly ONE = new Rational(1n, 1n);

  /**
   * Parses user input: integers, decimals, fractions and mixed signs.
   * Accepts "-3", "2.5", "-.75", "3/4", "-7/2", "1e2" is rejected on purpose,
   * Arabic-Indic digits (٠-٩) and the Arabic decimal separator (٫) and minus variants.
   * Returns null for anything that is not a finite rational number.
   */
  static parse(raw: string): Rational | null {
    if (raw == null) return null;
    let s = String(raw)
      .trim()
      .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
      .replace(/[٫,]/g, '.')
      .replace(/[−–—]/g, '-')
      .replace(/\s+/g, '');
    if (s === '' || s === '-' || s === '+') return null;
    if (s.startsWith('+')) s = s.slice(1);

    const frac = /^(-?)(\d+(?:\.\d+)?|\.\d+)\/(-?)(\d+(?:\.\d+)?|\.\d+)$/.exec(s);
    if (frac) {
      const a = Rational.parse(frac[1] + frac[2]);
      const b = Rational.parse(frac[3] + frac[4]);
      if (!a || !b || b.isZero()) return null;
      return a.div(b);
    }
    const dec = /^(-?)(\d*)(?:\.(\d+))?$/.exec(s);
    if (!dec || (dec[2] === '' && dec[3] === undefined)) return null;
    const sign = dec[1] === '-' ? -1n : 1n;
    const intPart = dec[2] === '' ? '0' : dec[2];
    const fracPart = dec[3] ?? '';
    const n = BigInt(intPart + fracPart) * sign;
    const d = 10n ** BigInt(fracPart.length);
    return new Rational(n, d);
  }

  add(o: Rational) {
    return new Rational(this.n * o.d + o.n * this.d, this.d * o.d);
  }
  sub(o: Rational) {
    return new Rational(this.n * o.d - o.n * this.d, this.d * o.d);
  }
  mul(o: Rational) {
    return new Rational(this.n * o.n, this.d * o.d);
  }
  div(o: Rational) {
    if (o.isZero()) throw new RangeError('Division by zero');
    return new Rational(this.n * o.d, this.d * o.n);
  }
  neg() {
    return new Rational(-this.n, this.d);
  }
  abs() {
    return new Rational(abs(this.n), this.d);
  }
  isZero() {
    return this.n === 0n;
  }
  isNegative() {
    return this.n < 0n;
  }
  isInteger() {
    return this.d === 1n;
  }
  equals(o: Rational) {
    return this.n === o.n && this.d === o.d;
  }
  toNumber() {
    return Number(this.n) / Number(this.d);
  }

  /** Plain text such as "-7/2" or "5". */
  toString() {
    return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`;
  }

  /** Finite decimal expansion when one exists (denominator only has 2s and 5s), else null. */
  toExactDecimal(): string | null {
    let d = this.d;
    let twos = 0;
    let fives = 0;
    while (d % 2n === 0n) {
      d /= 2n;
      twos++;
    }
    while (d % 5n === 0n) {
      d /= 5n;
      fives++;
    }
    if (d !== 1n) return null;
    const k = Math.max(twos, fives);
    const scaled = (this.n * 10n ** BigInt(k)) / this.d;
    if (k === 0) return scaled.toString();
    const neg = scaled < 0n;
    const digits = abs(scaled).toString().padStart(k + 1, '0');
    const out = `${digits.slice(0, -k)}.${digits.slice(-k)}`.replace(/\.?0+$/, '');
    return (neg ? '-' : '') + out;
  }

  /** Approximate decimal for display next to a non-terminating fraction. */
  toApprox(digits = 4): string {
    const v = this.toNumber();
    return Number(v.toFixed(digits)).toString();
  }

  /** LaTeX: integers stay plain, fractions become \frac with the sign outside. */
  toTex(): string {
    if (this.d === 1n) return this.n.toString();
    const sign = this.n < 0n ? '-' : '';
    return `${sign}\\frac{${abs(this.n)}}{${this.d}}`;
  }

  /** LaTeX wrapped in parentheses when negative, for use inside products: 4(-3). */
  toTexParen(): string {
    const t = this.toTex();
    return this.isNegative() ? `(${t})` : t;
  }
}

export const R = (n: number | string, d?: number): Rational => {
  if (typeof n === 'string') {
    const r = Rational.parse(n);
    if (!r) throw new RangeError(`Not a number: ${n}`);
    return r;
  }
  return Rational.of(n, d ?? 1);
};

export type Matrix = Rational[][];

export const toMatrix = (rows: (number | string)[][]): Matrix => rows.map((r) => r.map((v) => R(v)));
