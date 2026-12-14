import { describe, expect, it } from 'vitest';
import { R, Rational, toMatrix } from './rational';
import { classify, cramer, det, det2Steps, det3Diagonal, det3Expansion, rank, triangleArea } from './engine';
import {
  CHECK_3,
  EXAMPLE_1A,
  EXAMPLE_1B,
  EXAMPLE_2,
  EXAMPLE_3,
  EXAMPLE_4,
  EXAMPLE_5,
  EX_27,
  EX_30,
  KEY_CONCEPT_2X2,
} from '../content/book';

const pts = (p: [string, string][]) => p.map(([x, y]) => [R(x), R(y)] as [Rational, Rational]);
const sys = (s: { coeffs: string[][]; rhs: string[]; vars: string[] }) =>
  cramer(toMatrix(s.coeffs), s.rhs.map((v) => R(v)), s.vars);
const str = (xs: Rational[] | null) => xs?.map((x) => x.toString());

describe('Rational', () => {
  it('parses integers, decimals, fractions and Arabic digits', () => {
    expect(Rational.parse('-3')?.toString()).toBe('-3');
    expect(Rational.parse('2.5')?.toString()).toBe('5/2');
    expect(Rational.parse('-.75')?.toString()).toBe('-3/4');
    expect(Rational.parse('6/-8')?.toString()).toBe('-3/4');
    expect(Rational.parse('٣/٤')?.toString()).toBe('3/4');
    expect(Rational.parse('−7')?.toString()).toBe('-7');
    expect(Rational.parse('1,5')?.toString()).toBe('3/2');
  });
  it('rejects junk and division by zero', () => {
    for (const s of ['', '-', 'abc', '1/0', '1e3', '2..3', '3/', 'NaN', 'Infinity']) {
      expect(Rational.parse(s)).toBeNull();
    }
  });
  it('is exact where floats are not', () => {
    expect(R('0.1').add(R('0.2')).toString()).toBe('3/10');
    expect(R(1).div(R(3)).mul(R(3)).toString()).toBe('1');
  });
  it('formats decimals only when they terminate', () => {
    expect(R('7/4').toExactDecimal()).toBe('1.75');
    expect(R('1/3').toExactDecimal()).toBeNull();
    expect(R('-35/4').toExactDecimal()).toBe('-8.75');
  });
});

describe('Book examples (reference results)', () => {
  it('key concept |4 5; -3 6| = 39', () => {
    expect(det(toMatrix(KEY_CONCEPT_2X2)).toString()).toBe('39');
  });
  it('Example 1(a) = 77 with the book products 45 and -32', () => {
    const r = det2Steps(toMatrix(EXAMPLE_1A));
    expect(r.value.toString()).toBe('77');
    expect(r.main.toString()).toBe('45');
    expect(r.other.toString()).toBe('-32');
  });
  it('Example 1(b) = -24', () => {
    expect(det2Steps(toMatrix(EXAMPLE_1B)).value.toString()).toBe('-24');
  });
  it('Example 2 = -93 by diagonals, with the book intermediate products', () => {
    const r = det3Diagonal(toMatrix(EXAMPLE_2));
    expect(r.down.map((p) => p.value.toString())).toEqual(['72', '192', '-45']);
    expect(r.up.map((p) => p.value.toString())).toEqual(['-24', '120', '216']);
    expect(r.sumDown.toString()).toBe('219');
    expect(r.sumUp.toString()).toBe('312');
    expect(r.value.toString()).toBe('-93');
  });
  it('Example 2 = -93 by expansion: 4(-12) + 8(-3) + 3(-7)', () => {
    const r = det3Expansion(toMatrix(EXAMPLE_2));
    expect(r.minors.map(String)).toEqual(['-12', '-3', '-7']);
    expect(r.value.toString()).toBe('-93');
  });
  it('Example 3: tiger territory = 28 km² (32 - (-24))/2', () => {
    const r = triangleArea(...(pts(EXAMPLE_3) as [[Rational, Rational], [Rational, Rational], [Rational, Rational]]));
    expect(r.det.toString()).toBe('56');
    expect(r.area.toString()).toBe('28');
  });
  it('Example 4: x = -3, y = -5 (|C| = 38)', () => {
    const r = sys(EXAMPLE_4);
    expect(r.detC.toString()).toBe('38');
    expect(str(r.dets)).toEqual(['-114', '-190']);
    expect(str(r.solution)).toEqual(['-3', '-5']);
  });
  it('Example 5: x = 5, y = -2, z = 4 (|C| = 621)', () => {
    const r = sys(EXAMPLE_5);
    expect(r.detC.toString()).toBe('621');
    expect(str(r.dets)).toEqual(['3105', '-1242', '2484']);
    expect(str(r.solution)).toEqual(['5', '-2', '4']);
    expect(r.checks.every((c) => c.tex.includes('checkmark'))).toBe(true);
  });
});

describe('Book exercises with a single derivable answer', () => {
  it('Check 3 (maps): 35 square units × 0.25 = 8.75 km²', () => {
    const r = triangleArea(...(pts(CHECK_3.points) as [[Rational, Rational], [Rational, Rational], [Rational, Rational]]));
    expect(r.area.toString()).toBe('35');
    const unit = R(CHECK_3.unitKm);
    expect(r.area.mul(unit).mul(unit).toExactDecimal()).toBe('8.75');
  });
  it('Q27: 5 h on the highway and 2 h in cities', () => {
    expect(str(sys(EX_27).solution)).toEqual(['5', '2']);
  });
  it('Q30a: 650 small, 325 medium, 410 large', () => {
    expect(str(sys(EX_30).solution)).toEqual(['650', '325', '410']);
  });
  it('Q30b: next-day cost = 2426.25 riyal', () => {
    const [s, m, l] = sys(EX_30).solution!;
    const cost = R('1.25').mul(s.sub(R(140))).add(R('1.75').mul(m.add(R(125)))).add(R('2.25').mul(l.add(R(35))));
    expect(cost.toExactDecimal()).toBe('2426.25');
  });
});

describe('Edge cases', () => {
  it('zero determinant: no unique solution, classified correctly', () => {
    const inf = cramer(toMatrix([['1', '2'], ['2', '4']]), [R(3), R(6)]);
    expect(inf.solution).toBeNull();
    expect(inf.kind).toBe('infinite');
    const none = cramer(toMatrix([['1', '2'], ['2', '4']]), [R(3), R(7)]);
    expect(none.kind).toBe('none');
    const none3 = cramer(toMatrix([['1', '1', '1'], ['1', '1', '1'], ['0', '1', '2']]), [R(1), R(2), R(3)]);
    expect(none3.kind).toBe('none');
  });
  it('fractions and decimals stay exact', () => {
    const r = cramer(toMatrix([['0.5', '1/3'], ['2', '-1']]), [R('1'), R('0.25')]);
    // 0.5x + y/3 = 1 ; 2x - y = 0.25  -> x = 13/14 ... verify by substitution
    const [x, y] = r.solution!;
    expect(R('0.5').mul(x).add(R('1/3').mul(y)).toString()).toBe('1');
    expect(R(2).mul(x).sub(y).toString()).toBe('1/4');
  });
  it('collinear points give area 0', () => {
    const r = triangleArea([R(0), R(0)], [R(1), R(1)], [R(2), R(2)]);
    expect(r.collinear).toBe(true);
    expect(r.area.toString()).toBe('0');
  });
  it('area does not depend on vertex order (study tip p.86)', () => {
    const P = pts(EXAMPLE_3);
    const a = triangleArea(P[0], P[1], P[2]).area;
    const b = triangleArea(P[2], P[0], P[1]).area;
    const c = triangleArea(P[1], P[0], P[2]).area;
    expect([a, b, c].map(String)).toEqual(['28', '28', '28']);
  });
  it('rank and classify', () => {
    expect(rank(toMatrix([['1', '2'], ['2', '4']]))).toBe(1);
    expect(classify(toMatrix([['1', '0'], ['0', '1']]), [R(1), R(2)])).toBe('unique');
  });
  it('diagonal rule and expansion always agree (random integers)', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648), (seed % 21) - 10);
    for (let t = 0; t < 300; t++) {
      const m = [0, 1, 2].map(() => [0, 1, 2].map(() => R(rnd())));
      expect(det3Diagonal(m).value.equals(det3Expansion(m).value)).toBe(true);
    }
  });
});
