import { describe, expect, it } from 'vitest';
import { parseQuestion } from './parse';

const ok = (s: string) => {
  const r = parseQuestion(s);
  if (!r.ok) throw new Error(r.reason);
  return r;
};

describe('parseQuestion', () => {
  it('reads equations, moving terms to the right sides', () => {
    expect(ok('5x - 6y = 15, 3x + 4y = -29')).toEqual({ ok: true, tool: 'cr2', cells: [['5', '-6', '15'], ['3', '4', '-29']] });
    expect(ok('2x + y - 3 = 0\nx = y + 1')).toEqual({ ok: true, tool: 'cr2', cells: [['2', '1', '3'], ['1', '-1', '1']] });
    expect(ok('x + y + z = 6; 2x - y = 1; y + z = 5').cells).toEqual([['1', '1', '1', '6'], ['2', '-1', '0', '1'], ['0', '1', '1', '5']]);
    expect(ok('0.5x + 1/2 y = 3, x - y = 0').cells[0]).toEqual(['1/2', '1/2', '3']);
  });

  it('reads Arabic digits, Arabic minus and Arabic variable letters', () => {
    expect(ok('٥س − ٦ص = ١٥ و ٣س + ٤ص = −٢٩').cells).toEqual([['5', '-6', '15'], ['3', '4', '-29']]);
  });

  it('keeps Arabic words intact while reading lone letters as variables', () => {
    expect(ok('أوجد مساحة المثلث الذي رؤوسه 0 0 4 12 -2 8').tool).toBe('tri');
    expect(ok('حل النظام: س + ص = 5 و س - ص = 1').cells).toEqual([['1', '1', '5'], ['1', '-1', '1']]);
    expect(ok('صفحة 85: 5 -4 8 9').tool).toBe('det2');
  });

  it('reads three points as a triangle', () => {
    expect(ok('(0,0), (4,12), (-2,8)')).toEqual({ ok: true, tool: 'tri', cells: [['0', '0'], ['4', '12'], ['-2', '8']] });
  });

  it('reads bare numbers by count and ignores sizes and page numbers', () => {
    expect(ok('أوجد قيمة المحددة 2×2: 5 -4 8 9 ص 83')).toEqual({ ok: true, tool: 'det2', cells: [['5', '-4'], ['8', '9']] });
    expect(ok('3 -1 2 1 0 4 2 -3 5').tool).toBe('det3');
    expect(ok('مساحة المثلث 0 0 4 12 -2 8').tool).toBe('tri');
    expect(ok('5 -6 15 3 4 -29').tool).toBe('cr2');
    expect(ok('1 1 1 6 2 -1 0 1 0 1 1 5').tool).toBe('cr3');
  });

  it('explains what is missing instead of guessing', () => {
    const r = parseQuestion('5 4 3');
    expect(r.ok).toBe(false);
    expect(parseQuestion('').ok).toBe(false);
  });
});
