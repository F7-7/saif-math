import { Rational, type Matrix } from './rational';

/** One explained step of a worked solution. */
export interface Step {
  /** Short Arabic label (what we do). */
  title: string;
  /** Why we do it, in plain Arabic. */
  why?: string;
  /** LaTeX shown for this step. */
  tex: string;
}

/* ------------------------------------------------------------------ */
/* LaTeX helpers                                                       */
/* ------------------------------------------------------------------ */

export const vmatrix = (m: Matrix) =>
  `\\begin{vmatrix} ${m.map((r) => r.map((v) => v.toTex()).join(' & ')).join(' \\\\ ')} \\end{vmatrix}`;

export const bmatrix = (m: Matrix) =>
  `\\begin{bmatrix} ${m.map((r) => r.map((v) => v.toTex()).join(' & ')).join(' \\\\ ')} \\end{bmatrix}`;

/** Product written the way the textbook does: 4(2)(9), -8(6)(-4). */
const prodTex = (factors: Rational[]) =>
  factors.map((f, i) => (i === 0 ? f.toTex() : `(${f.toTex()})`)).join('');

/** a − b written with a parenthesised negative: 32 − (−24). */
const minusTex = (a: Rational, b: Rational) => `${a.toTex()} - ${b.toTexParen()}`;

const term = (v: Rational, x: string, first: boolean) => {
  if (v.isZero()) return '';
  const absV = v.abs();
  const coeff = absV.equals(Rational.ONE) ? '' : absV.toTex();
  const sign = v.isNegative() ? '-' : first ? '' : '+';
  return `${sign} ${coeff}${x}`;
};

/** Pretty linear equation such as 5x - 6y = 15 (zero coefficients omitted). */
export function equationTex(coeffs: Rational[], rhs: Rational, vars: string[]): string {
  let first = true;
  const parts: string[] = [];
  coeffs.forEach((c, i) => {
    const t = term(c, vars[i], first);
    if (t) {
      parts.push(t);
      first = false;
    }
  });
  return `${parts.length ? parts.join(' ') : '0'} = ${rhs.toTex()}`;
}

/* ------------------------------------------------------------------ */
/* Determinants                                                        */
/* ------------------------------------------------------------------ */

export function det2(m: Matrix): Rational {
  const [[a, b], [c, d]] = m;
  return a.mul(d).sub(c.mul(b));
}

export function det3(m: Matrix): Rational {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  return a.mul(e.mul(i).sub(f.mul(h))).sub(b.mul(d.mul(i).sub(f.mul(g)))).add(c.mul(d.mul(h).sub(e.mul(g))));
}

export function det(m: Matrix): Rational {
  if (m.length === 2) return det2(m);
  if (m.length === 3) return det3(m);
  throw new RangeError('Only 2×2 and 3×3 determinants are supported');
}

export interface Det2Result {
  value: Rational;
  main: Rational; // ad
  other: Rational; // cb
  steps: Step[];
}

export function det2Steps(m: Matrix): Det2Result {
  const [[a, b], [c, d]] = m;
  const main = a.mul(d);
  const other = c.mul(b);
  const value = main.sub(other);
  return {
    value,
    main,
    other,
    steps: [
      {
        title: 'تعريف محدِّدة الدرجة الثانية',
        why: 'نضرب عنصري القطر الرئيس، ثم نطرح منه حاصل ضرب عنصري القطر الآخر.',
        tex: `${vmatrix(m)} = ${a.toTex()}(${d.toTex()}) - ${c.toTex()}(${b.toTex()})`,
      },
      {
        title: 'نحسب كل حاصل ضرب',
        why: `القطر الرئيس: $${a.toTex()} \\times ${d.toTexParen()} = ${main.toTex()}$، والقطر الآخر: $${c.toTex()} \\times ${b.toTexParen()} = ${other.toTex()}$.`,
        tex: `= ${minusTex(main, other)}`,
      },
      {
        title: 'نبسِّط',
        why: other.isNegative() ? 'طرح عدد سالب يساوي جمع معكوسه.' : 'نطرح الناتجين.',
        tex: `= ${value.toTex()}`,
      },
    ],
  };
}

export interface DiagonalProduct {
  /** Cell coordinates [row, col] in the extended 3×5 grid. */
  cells: [number, number][];
  factors: Rational[];
  value: Rational;
}

export interface Det3DiagonalResult {
  value: Rational;
  down: DiagonalProduct[];
  up: DiagonalProduct[];
  sumDown: Rational;
  sumUp: Rational;
  extended: Matrix; // 3×5 matrix after re-writing columns 1 and 2
  steps: Step[];
}

/** Rule of diagonals exactly as the book teaches it (steps 1–4). */
export function det3Diagonal(m: Matrix): Det3DiagonalResult {
  const ext: Matrix = m.map((r) => [...r, r[0], r[1]]);
  const down: DiagonalProduct[] = [0, 1, 2].map((k) => {
    const cells: [number, number][] = [
      [0, k],
      [1, k + 1],
      [2, k + 2],
    ];
    const factors = cells.map(([r, c]) => ext[r][c]);
    return { cells, factors, value: factors.reduce((p, f) => p.mul(f), Rational.ONE) };
  });
  // Book order: start from the bottom row — g·e·c, h·f·a, i·d·b
  const up: DiagonalProduct[] = [0, 1, 2].map((k) => {
    const cells: [number, number][] = [
      [2, k],
      [1, k + 1],
      [0, k + 2],
    ];
    const factors = cells.map(([r, c]) => ext[r][c]);
    return { cells, factors, value: factors.reduce((p, f) => p.mul(f), Rational.ONE) };
  });
  const sumDown = down.reduce((s, p) => s.add(p.value), Rational.ZERO);
  const sumUp = up.reduce((s, p) => s.add(p.value), Rational.ZERO);
  const value = sumDown.sub(sumUp);
  const extTex = `\\left|\\begin{matrix} ${m
    .map((r) => r.map((v) => v.toTex()).join(' & '))
    .join(' \\\\ ')} \\end{matrix}\\right|\\begin{matrix} ${m.map((r) => `${r[0].toTex()} & ${r[1].toTex()}`).join(' \\\\ ')} \\end{matrix}`;
  const sumTex = (ps: DiagonalProduct[]) =>
    ps.map((p, i) => (i === 0 ? p.value.toTex() : p.value.isNegative() ? `+ (${p.value.toTex()})` : `+ ${p.value.toTex()}`)).join(' ');
  return {
    value,
    down,
    up,
    sumDown,
    sumUp,
    extended: ext,
    steps: [
      {
        title: 'الخطوة 1: أعد كتابة العمودين الأول والثاني عن يمين المحدِّدة',
        why: 'بهذا تكتمل الأقطار الثلاثة في كل اتجاه فنستطيع ضربها مباشرة.',
        tex: extTex,
      },
      {
        title: 'الخطوة 2: حاصل ضرب عناصر القطر الرئيس وموازياته',
        why: 'نضرب كل ثلاثة عناصر على خط مائل نازل، ثم نجمع النواتج.',
        tex: `${down.map((p) => `${prodTex(p.factors)} = ${p.value.toTex()}`).join(' \\qquad ')} \\\\[4pt] ${sumTex(down)} = ${sumDown.toTex()}`,
      },
      {
        title: 'الخطوة 3: حاصل ضرب عناصر القطر الآخر وموازياته',
        why: 'نضرب كل ثلاثة عناصر على خط مائل صاعد (نبدأ من الصف الأخير)، ثم نجمع.',
        tex: `${up.map((p) => `${prodTex(p.factors)} = ${p.value.toTex()}`).join(' \\qquad ')} \\\\[4pt] ${sumTex(up)} = ${sumUp.toTex()}`,
      },
      {
        title: 'الخطوة 4: اطرح ناتج الخطوة 3 من ناتج الخطوة 2',
        why: 'نواتج الأقطار النازلة موجبة الإشارة، ونواتج الأقطار الصاعدة تُطرح.',
        tex: `${minusTex(sumDown, sumUp)} = ${value.toTex()}`,
      },
    ],
  };
}

/** Second method in the book: expansion along the first row using 2×2 determinants. */
export function det3Expansion(m: Matrix): { value: Rational; minors: Rational[]; steps: Step[] } {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const M1: Matrix = [
    [e, f],
    [h, i],
  ];
  const M2: Matrix = [
    [d, f],
    [g, i],
  ];
  const M3: Matrix = [
    [d, e],
    [g, h],
  ];
  const minors = [det2(M1), det2(M2), det2(M3)];
  const value = a.mul(minors[0]).sub(b.mul(minors[1])).add(c.mul(minors[2]));
  const nb = b.neg();
  const coefTex = (k: Rational) => (k.isNegative() ? `(${k.toTex()})` : k.toTex());
  const signed = (k: Rational, first: boolean) =>
    first ? k.toTex() : k.isNegative() ? `- ${k.abs().toTex()}` : `+ ${k.toTex()}`;
  return {
    value,
    minors,
    steps: [
      {
        title: 'نفكّ المحدِّدة باستعمال عناصر الصف الأول',
        why: 'كل عنصر في الصف الأول يُضرب في محدِّدة $2\\times 2$ الناتجة بعد حذف صفه وعموده، والإشارات بالترتيب: $+$ ثم $-$ ثم $+$.',
        tex: `${vmatrix(m)} = ${a.toTex()}${vmatrix(M1)} - ${coefTex(b)}${vmatrix(M2)} + ${coefTex(c)}${vmatrix(M3)}`,
      },
      {
        title: 'نحسب محدِّدات الدرجة الثانية',
        why: `كل محدِّدة صغيرة = حاصل ضرب القطر الرئيس − حاصل ضرب القطر الآخر.`,
        tex: `${vmatrix(M1)} = ${minors[0].toTex()},\\quad ${vmatrix(M2)} = ${minors[1].toTex()},\\quad ${vmatrix(M3)} = ${minors[2].toTex()}`,
      },
      {
        title: 'نعوِّض ونبسِّط',
        why: 'نضرب ثم نجمع النواتج الثلاثة.',
        tex: `= ${signed(a, true)} \\times ${minors[0].toTexParen()} ${signed(nb, false)} \\times ${minors[1].toTexParen()} ${signed(c, false)} \\times ${minors[2].toTexParen()} = ${value.toTex()}`,
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Triangle area                                                       */
/* ------------------------------------------------------------------ */

export interface TriangleResult {
  matrix: Matrix;
  det: Rational;
  area: Rational;
  collinear: boolean;
  steps: Step[];
}

export function triangleArea(p1: [Rational, Rational], p2: [Rational, Rational], p3: [Rational, Rational]): TriangleResult {
  const one = Rational.ONE;
  const matrix: Matrix = [
    [p1[0], p1[1], one],
    [p2[0], p2[1], one],
    [p3[0], p3[1], one],
  ];
  const diag = det3Diagonal(matrix);
  const D = diag.value;
  const area = D.abs().div(Rational.of(2));
  const half = '\\frac{1}{2}';
  const steps: Step[] = [
    {
      title: 'نكتب القانون ونعوِّض الإحداثيات',
      why: 'كل رأس $(x, y)$ يصبح صفًا في المحدِّدة، والعمود الثالث كله 1.',
      tex: `A = ${half}\\left| ${vmatrix(matrix)} \\right|`,
    },
    {
      title: 'نحسب المحدِّدة بقاعدة الأقطار',
      why: 'مجموع نواتج الأقطار النازلة ناقص مجموع نواتج الأقطار الصاعدة.',
      tex: `${vmatrix(matrix)} = ${minusTex(diag.sumDown, diag.sumUp)} = ${D.toTex()}`,
    },
    {
      title: 'نأخذ القيمة المطلقة ونضرب في ½',
      why: 'المساحة لا تكون سالبة، لذلك نستعمل القيمة المطلقة للمقدار.',
      tex: `A = ${half}\\,\\left|${D.toTex()}\\right| = ${area.toTex()}${area.isInteger() ? '' : area.toExactDecimal() ? ` = ${area.toExactDecimal()}` : ''}`,
    },
  ];
  return { matrix, det: D, area, collinear: D.isZero(), steps };
}

/* ------------------------------------------------------------------ */
/* Linear systems: rank-based classification + Cramer's rule          */
/* ------------------------------------------------------------------ */

export function rank(m: Matrix): number {
  const a = m.map((r) => [...r]);
  const rows = a.length;
  const cols = a[0]?.length ?? 0;
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let p = r;
    while (p < rows && a[p][c].isZero()) p++;
    if (p === rows) continue;
    [a[r], a[p]] = [a[p], a[r]];
    for (let i = 0; i < rows; i++) {
      if (i !== r && !a[i][c].isZero()) {
        const k = a[i][c].div(a[r][c]);
        for (let j = c; j < cols; j++) a[i][j] = a[i][j].sub(k.mul(a[r][j]));
      }
    }
    r++;
  }
  return r;
}

export type SystemKind = 'unique' | 'none' | 'infinite';

export function classify(C: Matrix, rhs: Rational[]): SystemKind {
  const n = C.length;
  const rc = rank(C);
  const ra = rank(C.map((r, i) => [...r, rhs[i]]));
  if (rc === n) return 'unique';
  return ra > rc ? 'none' : 'infinite';
}

/** Replace column `col` of C by the constants column. */
export function replaceColumn(C: Matrix, col: number, rhs: Rational[]): Matrix {
  return C.map((r, i) => r.map((v, j) => (j === col ? rhs[i] : v)));
}

export interface CramerResult {
  n: 2 | 3;
  C: Matrix;
  rhs: Rational[];
  detC: Rational;
  kind: SystemKind;
  /** Determinants with each column replaced (Dx, Dy, Dz). */
  dets: Rational[];
  replaced: Matrix[];
  solution: Rational[] | null;
  steps: Step[];
  checks: Step[];
}

const VARS2 = ['x', 'y'];
const VARS3 = ['x', 'y', 'z'];

export function cramer(C: Matrix, rhs: Rational[], varNames?: string[]): CramerResult {
  const n = C.length as 2 | 3;
  if (n !== 2 && n !== 3) throw new RangeError('Cramer supports 2 or 3 equations');
  const vars = varNames ?? (n === 2 ? VARS2 : VARS3);
  const detC = det(C);
  const replaced = vars.map((_, k) => replaceColumn(C, k, rhs));
  const dets = replaced.map((m) => det(m));
  const kind = classify(C, rhs);

  const systemTex = `\\begin{aligned} ${C.map((r, i) => equationTex(r, rhs[i], vars).replace('=', '&=')).join(' \\\\ ')} \\end{aligned}`;

  const steps: Step[] = [
    {
      title: 'نكتب مصفوفة المعاملات C',
      why: 'عناصرها معاملات المتغيرات بعد ترتيب النظام، وعمود الثوابت يبقى منفصلًا.',
      tex: `${systemTex} \\qquad C = ${bmatrix(C)}`,
    },
    {
      title: 'نحسب محدِّدة مصفوفة المعاملات',
      why: 'قاعدة كرامر لا تعمل إلا إذا كانت $|C| \\neq 0$.',
      tex: `|C| = ${vmatrix(C)} = ${detC.toTex()}`,
    },
  ];

  if (detC.isZero()) {
    const verdict =
      kind === 'none'
        ? 'المعادلات متناقضة: لا يوجد حل للنظام.'
        : 'المعادلات غير مستقلة: يوجد عدد لانهائي من الحلول.';
    steps.push({
      title: 'لا يمكن استعمال قاعدة كرامر',
      why: `$|C| = 0$، فلا يكون للنظام حل وحيد. (للاطّلاع: ${verdict})`,
      tex: `|C| = 0`,
    });
    return { n, C, rhs, detC, kind, dets, replaced, solution: null, steps, checks: [] };
  }

  const solution = dets.map((d) => d.div(detC));
  vars.forEach((v, k) => {
    const val = solution[k];
    const dec = !val.isInteger() ? val.toExactDecimal() : null;
    steps.push({
      title: `نوجد ${v}: نستبدل عمود معاملات ${v} بعمود الثوابت`,
      why: `البسط هو محدِّدة $C$ بعد وضع الثوابت مكان العمود رقم ${k + 1}، والمقام دائمًا $|C|$.`,
      tex: `${v} = \\frac{${vmatrix(replaced[k])}}{|C|} = \\frac{${dets[k].toTex()}}{${detC.toTex()}} = ${val.toTex()}${dec ? ` = ${dec}` : ''}`,
    });
  });

  const checks: Step[] = C.map((row, i) => {
    const lhsTex = row
      .map((c, j) => `${j === 0 ? c.toTex() : c.isNegative() ? `- ${c.abs().toTex()}` : `+ ${c.toTex()}`}${solution[j].isNegative() || !solution[j].isInteger() ? `\\left(${solution[j].toTex()}\\right)` : `(${solution[j].toTex()})`}`)
      .join(' ');
    const lhs = row.reduce((s, c, j) => s.add(c.mul(solution[j])), Rational.ZERO);
    const ok = lhs.equals(rhs[i]);
    return {
      title: `التحقق في المعادلة ${i + 1}`,
      why: ok ? 'الطرفان متساويان، إذن الحل صحيح.' : 'الطرفان غير متساويين!',
      tex: `${lhsTex} \\overset{?}{=} ${rhs[i].toTex()} \\;\\Rightarrow\\; ${lhs.toTex()} = ${rhs[i].toTex()} \\;${ok ? '\\checkmark' : '\\times'}`,
    };
  });

  return { n, C, rhs, detC, kind, dets, replaced, solution, steps, checks };
}
