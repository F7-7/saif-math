/**
 * Reads a question the way a student would type or paste it and decides what it is:
 *   - equations  «2x + 3y = 5, x - y = 1»   → system (Cramer)
 *   - points     «(0,0) (4,12) (-2,8)»      → triangle area
 *   - bare numbers «5 -4 8 9»               → 4 = 2×2, 9 = 3×3, 6 = 2-equation system
 *                                             (or triangle when the text talks about area), 12 = 3 equations
 * Values stay as strings; Rational.parse validates them later.
 */
export type ToolKey = 'det2' | 'det3' | 'tri' | 'cr2' | 'cr3';

export type Parsed = { ok: true; tool: ToolKey; cells: string[][] } | { ok: false; reason: string };

const NUM = String.raw`\d+(?:\.\d+)?(?:\/\d+)?`;

/** Arabic-Indic digits, Arabic punctuation, unicode minus, Arabic variable letters → plain ASCII. */
export function normalize(text: string): string {
  return text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[−–—]/g, '-')
    .replace(/٫/g, '.')
    .replace(/[،؛]/g, ',')
    // a lone Arabic letter is a variable (س = x, ص = y, ع = z); inside a word it is just a letter.
    // «ص 85» is a page reference, not y.
    .replace(/(?<![\u0621-\u064A])س(?![\u0621-\u064A])/g, 'x')
    .replace(/(?<![\u0621-\u064A])ص(?![\u0621-\u064A]|\s*\d)/g, 'y')
    .replace(/(?<![\u0621-\u064A])ع(?![\u0621-\u064A])/g, 'z')
    .replace(/[XYZ]/g, (c) => c.toLowerCase());
}

const chunk = (xs: string[], n: number) => Array.from({ length: xs.length / n }, (_, i) => xs.slice(i * n, i * n + n));

type Frac = [number, number];

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

/** [n, d] → "n" or "n/d", reduced, sign on the numerator. */
function fmt([n, d]: Frac): string {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  let [a, b] = [n / g, d / g];
  if (b < 0) [a, b] = [-a, -b];
  return b === 1 ? String(a) : `${a}/${b}`;
}

/** One term's number as an exact fraction: "2.5" → [25, 10], "3/4" → [3, 4]. */
function toFrac(s: string): Frac | null {
  const [num, den = '1'] = s.split('/');
  const scale = num.includes('.') ? 10 ** num.split('.')[1].length : 1;
  const d = Number(den) * scale;
  return d ? [Math.round(Number(num) * scale), d] : null;
}

/** «2x - y + 3 = 4» → coefficients of x, y, z (left side) and the constant (right side), exact. */
function parseEquation(eq: string): { coef: Record<'x' | 'y' | 'z', Frac>; rhs: Frac } | null {
  const sides = eq.replace(/\s+/g, '').replace(/\*/g, '').split('=');
  if (sides.length !== 2 || !sides[0] || !sides[1]) return null;
  const acc: Record<'x' | 'y' | 'z' | 'c', Frac> = { x: [0, 1], y: [0, 1], z: [0, 1], c: [0, 1] };
  const add = (k: keyof typeof acc, [n, d]: Frac) => {
    const [a, b] = acc[k];
    acc[k] = [a * d + n * b, b * d];
  };
  const term = new RegExp(String.raw`^([+-]?)(${NUM})?([xyz])?$`);
  for (const [side, sign] of [
    [sides[0], 1],
    [sides[1], -1],
  ] as const) {
    for (const t of side.match(/[+-]?[^+-]+/g) ?? []) {
      const m = term.exec(t);
      if (!m || (!m[2] && !m[3])) return null;
      const f = toFrac(m[2] ?? '1');
      if (!f) return null;
      const n = (m[1] === '-' ? -f[0] : f[0]) * sign;
      // variables stay on the left, constants move to the right
      if (m[3]) add(m[3] as 'x' | 'y' | 'z', [n, f[1]]);
      else add('c', [-n, f[1]]);
    }
  }
  return { coef: { x: acc.x, y: acc.y, z: acc.z }, rhs: acc.c };
}

/** Linear system from text with «=». */
function parseSystem(text: string): Parsed | null {
  const parts = text
    .split(/[\n;,]|\s+و\s*(?=[-+\dxyz(])/)
    // drop the words around an equation («حل النظام: …») and keep only the math
    .map((s) => s.replace(/[^\dxyz+\-*/=.\s]/g, ' ').trim())
    .filter((s) => s.includes('='));
  if (parts.length === 0) return null;
  const rows: NonNullable<ReturnType<typeof parseEquation>>[] = [];
  for (const p of parts) {
    const r = parseEquation(p);
    if (!r) return { ok: false, reason: `لم أستطع قراءة المعادلة: ${p}` };
    rows.push(r);
  }
  const n = rows.length;
  if (n !== 2 && n !== 3) return { ok: false, reason: 'اكتب معادلتين (x و y) أو ثلاث معادلات (x و y و z).' };
  const vars = (n === 2 ? ['x', 'y'] : ['x', 'y', 'z']) as ('x' | 'y' | 'z')[];
  if (n === 2 && rows.some((r) => r.coef.z[0] !== 0)) return { ok: false, reason: 'في معادلتين استعمل المتغيرين x و y فقط.' };
  return { ok: true, tool: n === 2 ? 'cr2' : 'cr3', cells: rows.map((r) => [...vars.map((v) => fmt(r.coef[v])), fmt(r.rhs)]) };
}

const AREA = /مثلث|مساحه|مساحة|رؤوس|رووس|نقاط|area|triangle/i;

export function parseQuestion(input: string): Parsed {
  const text = normalize(input);
  if (!text.trim()) return { ok: false, reason: 'اكتب السؤال أولًا.' };

  if (text.includes('=')) {
    const sys = parseSystem(text);
    if (sys) return sys;
  }

  const pts = [...text.matchAll(new RegExp(String.raw`\(\s*(-?${NUM})\s*,\s*(-?${NUM})\s*\)`, 'g'))];
  if (pts.length === 3) return { ok: true, tool: 'tri', cells: pts.map((m) => [m[1], m[2]]) };

  const nums = (
    text
      .replace(/\b[23]\s*[x×*]\s*[234]\b/g, ' ') // «2×2», «3x4»: sizes, not entries
      .replace(/(?:ص|صفحه|صفحة|مثال|تمرين|سؤال)\s*\d+/g, ' ') // page / exercise numbers
      .match(new RegExp(String.raw`-?${NUM}`, 'g')) ?? []
  ).map((s) => s.replace(/^-0$/, '0'));

  switch (nums.length) {
    case 4:
      return { ok: true, tool: 'det2', cells: chunk(nums, 2) };
    case 9:
      return { ok: true, tool: 'det3', cells: chunk(nums, 3) };
    case 6:
      return AREA.test(text) ? { ok: true, tool: 'tri', cells: chunk(nums, 2) } : { ok: true, tool: 'cr2', cells: chunk(nums, 3) };
    case 12:
      return { ok: true, tool: 'cr3', cells: chunk(nums, 4) };
    default:
      return {
        ok: false,
        reason:
          nums.length === 0
            ? 'لم أجد أرقامًا في السؤال.'
            : `وجدت ${nums.length} أرقام. اكتب 4 أرقام لمحدِّدة 2×2، أو 9 لمحدِّدة 3×3، أو المعادلات نفسها مثل 2x + 3y = 5.`,
      };
  }
}
