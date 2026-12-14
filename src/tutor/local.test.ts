import { afterEach, describe, expect, it, vi } from 'vitest';
import { localReply, looksLikeAnswer, normalize, parseGrid, isEngineIntent } from './local';

afterEach(() => vi.restoreAllMocks());

describe('local tutor — typed matrices and systems', () => {
  it('parses 2×2, 3×3 and augmented grids', () => {
    expect(parseGrid('5 -4; 8 9')?.length).toBe(2);
    expect(parseGrid('4 -8 3\n-3 2 6\n-4 5 9')?.[0].length).toBe(3);
    expect(parseGrid('5 -6 15; 3 4 -29')?.[0].length).toBe(3);
    expect(parseGrid('1 2; 3')).toBeNull();
    expect(parseGrid('ما هي المحددة')).toBeNull();
  });

  it('computes Example 1a (77) and Example 2 (−93) with the exact engine', () => {
    const a = localReply('5 -4; 8 9', {});
    expect(a.exact).toBe(true);
    expect(a.text).toContain('= 77$');
    const b = localReply('4 -8 3; -3 2 6; -4 5 9', {});
    expect(b.text).toContain('|A| = -93$');
  });

  it('solves Example 4 by Cramer from an augmented matrix', () => {
    const r = localReply('5 -6 15; 3 4 -29', {});
    expect(r.text).toContain('$x = -3$');
    expect(r.text).toContain('$y = -5$');
  });

  it('reports a singular system instead of a fake answer', () => {
    const r = localReply('1 2 3; 2 4 6', {});
    expect(r.text).not.toContain('**الحل:**');
  });
});

describe('local tutor — practice, hints and error analysis', () => {
  it('gives hints before the solution, then the solution', () => {
    const q = localReply('أعطني مثال مشابه', {});
    expect(q.state.pending).toBeDefined();
    const h1 = localReply('تلميح', q.state);
    expect(h1.text).toContain('تلميح 1');
    const h2 = localReply('تلميح', h1.state);
    expect(h2.text).toContain('تلميح 2');
    const sol = localReply('الحل', h2.state);
    expect(sol.text).toContain('الحل خطوة بخطوة');
    expect(sol.state.pending).toBeUndefined();
  });

  it('diagnoses "added instead of subtracted" on a 2×2', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9); // every entry = 8 → |8 8; 8 8| = 0
    const q = localReply('مثال مشابه', { topic: 'det2' });
    const wrong = localReply('128', q.state);
    expect(wrong.text).toContain('جمعت');
    const right = localReply('0', q.state);
    expect(right.text).toContain('إجابة صحيحة');
  });

  it('does not treat a question containing digits as an answer', () => {
    expect(looksLikeAnswer('اشرح محددة 2×2')).toBe(false);
    expect(looksLikeAnswer('77')).toBe(true);
    expect(looksLikeAnswer('x = -3, y = -5')).toBe(true);
    expect(looksLikeAnswer('الإجابة هي ٢٨')).toBe(true);
  });

  it('routes explanations away from the engine and practice to it', () => {
    expect(isEngineIntent('اشرح قاعدة كرامر', {})).toBe(false);
    expect(isEngineIntent('2 3; 4 5', {})).toBe(true);
    expect(isEngineIntent('مثال مشابه', {})).toBe(true);
  });

  it('normalizes Arabic spelling variants', () => {
    expect(normalize('المحدِّدة الثانية')).toBe('المحدده الثانيه');
  });

  it('explains topics from the book', () => {
    expect(localReply('متى نستعمل قاعدة كرامر؟', {}).text).toContain('|C| \\neq 0');
    expect(localReply('لماذا القيمة المطلقة في المساحة', {}).text).toContain('ترتيب');
    expect(localReply('اشرح قاعدة الأقطار', {}).text).toContain('-93');
  });
});
