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

describe('local tutor — always replies', () => {
  it('computes numbers written inside a sentence', () => {
    const r = localReply('احسب محددة 5 -4 8 9', {});
    expect(r.exact).toBe(true);
    expect(r.text).toContain('= 77$');
    expect(localReply('حل النظام 5 -6 15 و 3 4 -29', {}).text).toContain('$x = -3$');
    expect(localReply('كم محددة 4 -8 3 -3 2 6 -4 5 9', {}).text).toContain('|A| = -93$');
  });

  it('reads six numbers about a triangle as its vertices (Example 3 = 28)', () => {
    const r = localReply('مساحة مثلث رؤوسه 0 0 و 4 12 و -2 8', {});
    expect(r.text).toContain('**المساحة:** $28$');
  });

  it('does not mistake sizes or page numbers for a matrix', () => {
    expect(localReply('ما الفرق بين محددة 2×2 و 3×3', {}).exact).toBe(false);
    expect(localReply('اشرح مثال 3 ص 85', {}).text).not.toContain('قرأت أرقامك');
  });

  it('never answers "I did not understand"', () => {
    for (const q of ['كيف حالك اليوم؟', 'ما رأيك في الطقس', 'abc', '؟']) {
      const r = localReply(q, {});
      expect(r.text).not.toContain('لم أفهم');
      expect(r.text).toContain('خلاصة الدرس');
    }
  });

  it('points to the quick calculator page', () => {
    expect(localReply('أريد الحاسبة السريعة', {}).text).toContain('calc.html');
    expect(localReply('أريد صفحة الحل', {}).text).toContain('calc.html');
  });

  it('answers thanks and greetings politely', () => {
    expect(localReply('شكرا لك', {}).text).toContain('العفو');
    expect(localReply('مشكور يا أستاذ', {}).text).toContain('العفو');
    expect(localReply('السلام عليكم', {}).text).toContain('أهلًا');
  });
});
