import { describe, expect, it } from 'vitest';
import { det3Expansion } from './engine';
import { Rational } from './rational';

const M = [
  [4, -8, 3],
  [-3, 2, 6],
  [-4, 5, 9],
].map((r) => r.map((v) => Rational.of(v)));

describe('3×3 expansion steps (book Example 2)', () => {
  const steps = det3Expansion(M).steps;
  // colours are presentation only: compare the maths with them stripped
  const plain = (t: string) => t.replace(/\\textcolor\{#[0-9a-f]+\}/g, '').replace(/\{|\}/g, '').replace(/\\,/g, ' ').replace(/\s+/g, ' ').trim();
  it('starts with the sign pattern + − +', () => {
    expect(plain(steps[0].tex)).toContain('\\boxed+ & \\boxed- & \\boxed+');
  });
  it('works each small determinant like a 2×2', () => {
    expect(plain(steps[2].tex)).toContain('= 2(9) - 5(6) = 18 - 30 = -12');
    expect(plain(steps[3].tex)).toContain('= -3(9) - (-4)(6) = -27 - (-24) = -3');
    expect(plain(steps[4].tex)).toContain('= -3(5) - (-4)(2) = -15 - (-8) = -7');
  });
  it('keeps every sign when substituting and multiplying', () => {
    expect(plain(steps[5].tex)).toBe('= 4(-12) - (-8)(-3) + 3(-7)');
    expect(steps[6].tex).toBe('= -48 - 24 - 21');
    expect(steps.at(-1)?.tex).toBe('= -93');
  });
});
