/**
 * Local explanation mode for the tutor.
 *
 * Works with no network and no API key. Every number it prints comes from the
 * exact math engine, never from a language model. Replies use a tiny markdown
 * subset rendered by <RichText>: paragraphs, "- " lists, **bold**, $inline$ and
 * $$display$$ math.
 */
import { cramer, det2Steps, det3Diagonal, triangleArea, vmatrix, bmatrix, equationTex, type Step } from '../math/engine';
import { R, Rational, type Matrix } from '../math/rational';

/** The one-page quick calculator (rows × columns → answer). */
export const CALC_URL = `${import.meta.env.BASE_URL}calc.html`;

export type Topic = 'det2' | 'det3' | 'area' | 'cramer';

interface Pending {
  kind: Topic;
  question: string;
  hints: string[];
  hintsGiven: number;
  solution: string;
  /** Returns feedback for a student's answer, or null if it could not be read. */
  check: (raw: string) => { ok: boolean; text: string } | null;
}

export interface LocalState {
  topic?: Topic;
  pending?: Pending;
}

export interface LocalReply {
  text: string;
  state: LocalState;
  /** true when the reply was produced by the exact engine (matrix, check, hint, solution, new problem). */
  exact: boolean;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

const randInt = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
const nz = (lo: number, hi: number) => {
  let v = 0;
  while (v === 0) v = randInt(lo, hi);
  return v;
};

const stepsText = (steps: Step[]) =>
  steps
    .map((s, i) => `**${i + 1}. ${s.title}**${s.why ? ` — ${s.why}` : ''}\n$$${s.tex}$$`)
    .join('\n\n');

/** Reads every number in a free-text answer (supports Arabic digits, fractions, decimals). */
function numbersIn(raw: string): Rational[] {
  const cleaned = raw.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[−–]/g, '-');
  const tokens = cleaned.match(/-?\d+(?:[.,٫]\d+)?(?:\/-?\d+)?/g) ?? [];
  return tokens.map((t) => Rational.parse(t)).filter((r): r is Rational => r !== null);
}

/** True when the message is an answer ("77", "x = -3, y = -5"), not a question that happens to contain digits. */
export function looksLikeAnswer(raw: string): boolean {
  if (numbersIn(raw).length === 0) return false;
  const rest = normalize(raw)
    .replace(/[٠-٩0-9.,،٫/\-−–+=()\s:xyzسصع]/g, '')
    .replace(/(الاجابه|الجواب|اجابتي|هي|يساوي|تساوي|المساحه|القيمه|وحده|مربعه|كم2|km)/g, '');
  return rest.length <= 2;
}

/* ------------------------------------------------------------------ */
/* Matrix / system typed by the student                                */
/* ------------------------------------------------------------------ */

/**
 * "2 3; 4 5" or one row per line → a 2×2 / 3×3 matrix (determinant)
 * or a 2×3 / 3×4 augmented matrix (system solved by Cramer's rule).
 */
export function parseGrid(raw: string): Matrix | null {
  const rows = raw
    .replace(/[[\]]/g, '')
    .split(/[;\n|؛]+/)
    .map((r) => r.trim())
    .filter(Boolean);
  if (rows.length < 2 || rows.length > 3) return null;
  const m: Matrix = [];
  for (const row of rows) {
    const cells = row.split(/[\s,،]+/).filter(Boolean);
    const parsed = cells.map((c) => Rational.parse(c));
    if (parsed.some((p) => p === null)) return null;
    m.push(parsed as Rational[]);
  }
  const w = m[0].length;
  if (!m.every((r) => r.length === w)) return null;
  if (w !== m.length && w !== m.length + 1) return null;
  return m;
}

function solveGrid(m: Matrix): string {
  const n = m.length;
  if (m[0].length === n) {
    if (n === 2) {
      const r = det2Steps(m);
      return `هذه مصفوفة من النوع $2\\times 2$. نحسب محدِّدتها بالمحرك الدقيق:\n\n${stepsText(r.steps)}\n\n**النتيجة:** $${vmatrix(m)} = ${r.value.toTex()}$`;
    }
    const r = det3Diagonal(m);
    return `هذه مصفوفة من النوع $3\\times 3$. نحسب محدِّدتها بقاعدة الأقطار كما في الكتاب:\n\n${stepsText(r.steps)}\n\n**النتيجة:** $|A| = ${r.value.toTex()}$`;
  }
  const C = m.map((r) => r.slice(0, n));
  const rhs = m.map((r) => r[n]);
  const vars = n === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
  const res = cramer(C, rhs, vars);
  const sys = C.map((r, i) => equationTex(r, rhs[i], vars)).join('\\\\');
  let out = `فهمت أنك كتبت نظامًا (آخر عمود هو الثوابت):\n$$\\begin{gathered}${sys}\\end{gathered}$$\n\n${stepsText(res.steps)}`;
  if (res.solution) {
    out += `\n\n**الحل:** ${vars.map((v, i) => `$${v} = ${res.solution![i].toTex()}$`).join('، ')}`;
    if (res.checks.length) out += `\n\n**التحقق:**\n\n${stepsText(res.checks)}`;
  }
  return out;
}

/**
 * Numbers typed in a sentence ("احسب محددة 5 -4 8 9") read as a matrix by count:
 * 4 → 2×2, 9 → 3×3, 6 → 2×3 system (or triangle vertices when the message is about area), 12 → 3×4 system.
 * Sizes ("2×2"), page and exercise numbers ("ص 85", "تمرين 12") are ignored first.
 */
function looseNumbersReply(raw: string, t: string): string | null {
  const stripped = raw
    .replace(/\d\s*[×xX*]\s*\d/g, ' ')
    .replace(/(ص|صفحة|صفحه|الصفحة|مثال|تمرين|سؤال|سوال|الدرس|درس)\s*\d+(\s*[-–]\s*\d+)?/g, ' ');
  const n = numbersIn(stripped);
  const rows = (w: number) => Array.from({ length: n.length / w }, (_, i) => n.slice(i * w, i * w + w));
  if (n.length === 6 && has(t, K.area)) {
    const [a, b, c] = rows(2) as [Rational, Rational][];
    const r = triangleArea(a, b, c);
    return `قرأت الأرقام كرؤوس مثلث: $(${a[0].toTex()}, ${a[1].toTex()})$، $(${b[0].toTex()}, ${b[1].toTex()})$، $(${c[0].toTex()}, ${c[1].toTex()})$.\n\n${stepsText(r.steps)}\n\n**المساحة:** $${r.area.toTex()}$ وحدة مربعة`;
  }
  const shape: Record<number, number> = { 4: 2, 9: 3, 6: 3, 12: 4 };
  const w = shape[n.length];
  if (!w) return null;
  const m = rows(w);
  const how = w === m.length ? 'مصفوفة' : 'نظامًا (آخر عمود = الثوابت)';
  return `قرأت أرقامك ${how} من ${m.length} صفوف و${w} أعمدة، بالترتيب الذي كتبتها به:\n\n${solveGrid(m)}`;
}

/** Never "I didn't understand": a compact answer that covers every rule of the lesson. */
const OVERVIEW = `هذه خلاصة الدرس، وفيها غالبًا جواب سؤالك:

- **محدِّدة 2×2:** $\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - cb$ (القطر الرئيس − القطر الآخر).
- **محدِّدة 3×3:** قاعدة الأقطار: مجموع نواتج الأقطار النازلة − مجموع نواتج الأقطار الصاعدة.
- **مساحة المثلث:** $A = \\tfrac12\\,|\\det|$ حيث صفوف المحدِّدة هي الرؤوس $(x, y, 1)$.
- **قاعدة كرامر:** $x = \\dfrac{|C_x|}{|C|}$ وهكذا لـ $y$ و $z$، بشرط $|C| \\neq 0$.

اكتب لي أرقام مسألتك مباشرة (مثل \`5 -4; 8 9\`) وسأحلها خطوة بخطوة، أو اكتب سؤالك في [صفحة الحل](${CALC_URL}) وامش فيه خطوة خطوة.`;

/* ------------------------------------------------------------------ */
/* Practice problems generated by the engine                           */
/* ------------------------------------------------------------------ */

function newDet2(): Pending {
  const m: Matrix = [
    [R(nz(-9, 9)), R(randInt(-9, 9))],
    [R(randInt(-9, 9)), R(nz(-9, 9))],
  ];
  const r = det2Steps(m);
  const [[a, b], [c, d]] = m;
  return {
    kind: 'det2',
    question: `**مثال مشابه (إثرائي، ليس من الكتاب):** أوجد قيمة المحدِّدة\n$$${vmatrix(m)}$$\nاكتب إجابتك هنا وسأخبرك إن كانت صحيحة، أو اطلب **تلميحًا**.`,
    hints: [
      `ابدأ بالقطر الرئيس: اضرب $${a.toTex()}$ في $${d.toTex()}$.`,
      `حاصل ضرب القطر الرئيس هو $${r.main.toTex()}$. الآن اضرب عنصري القطر الآخر $${c.toTexParen()}$ و $${b.toTexParen()}$ واطرح الناتج.`,
    ],
    hintsGiven: 0,
    solution: `${stepsText(r.steps)}\n\n**الإجابة:** $${r.value.toTex()}$`,
    check: (raw) => {
      const [v] = numbersIn(raw);
      if (!v) return null;
      if (v.equals(r.value)) return { ok: true, text: `إجابة صحيحة! $${vmatrix(m)} = ${r.value.toTex()}$` };
      let why = 'راجع الضرب والإشارات خطوة بخطوة.';
      if (v.equals(r.main.add(r.other))) why = 'يبدو أنك **جمعت** ناتجي القطرين، والصحيح أن **تطرح** ناتج القطر الآخر من ناتج القطر الرئيس.';
      else if (v.equals(r.other.sub(r.main))) why = 'يبدو أنك عكست الترتيب: نطرح القطر **الآخر** من القطر **الرئيس** وليس العكس.';
      else if (v.equals(a.mul(b).sub(c.mul(d)))) why = 'يبدو أنك ضربت عناصر الصفوف؛ اضرب عناصر **الأقطار**: $ad$ ثم $cb$.';
      else if (v.equals(r.main.sub(r.other.neg()))) why = 'انتبه لإشارة القطر الآخر: طرح عدد سالب يعني جمع قيمته الموجبة.';
      return { ok: false, text: `ليست صحيحة بعد. ${why}` };
    },
  };
}

function newDet3(): Pending {
  const m: Matrix = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => R(randInt(-6, 6))));
  const r = det3Diagonal(m);
  return {
    kind: 'det3',
    question: `**مثال مشابه (إثرائي، ليس من الكتاب):** أوجد قيمة المحدِّدة بقاعدة الأقطار\n$$${vmatrix(m)}$$\nاكتب إجابتك أو اطلب **تلميحًا**.`,
    hints: [
      'أعد كتابة العمودين الأول والثاني على يمين المحدِّدة، ثم ارسم ثلاثة أقطار نازلة وثلاثة صاعدة.',
      `مجموع نواتج الأقطار النازلة يساوي $${r.sumDown.toTex()}$. احسب مجموع نواتج الأقطار الصاعدة واطرحه منه.`,
    ],
    hintsGiven: 0,
    solution: `${stepsText(r.steps)}\n\n**الإجابة:** $${r.value.toTex()}$`,
    check: (raw) => {
      const [v] = numbersIn(raw);
      if (!v) return null;
      if (v.equals(r.value)) return { ok: true, text: `إجابة صحيحة! قيمة المحدِّدة $${r.value.toTex()}$` };
      let why = 'راجع نواتج الأقطار الستة واحدًا واحدًا.';
      if (v.equals(r.sumDown.add(r.sumUp))) why = 'يبدو أنك **جمعت** المجموعين؛ نطرح مجموع الأقطار الصاعدة من مجموع النازلة.';
      else if (v.equals(r.sumUp.sub(r.sumDown))) why = 'يبدو أنك عكست الطرح: النازلة − الصاعدة.';
      return { ok: false, text: `ليست صحيحة بعد. ${why}` };
    },
  };
}

function newArea(): Pending {
  let pts: [Rational, Rational][];
  let r;
  do {
    pts = Array.from({ length: 3 }, () => [R(randInt(-6, 8)), R(randInt(-6, 8))] as [Rational, Rational]);
    r = triangleArea(pts[0], pts[1], pts[2]);
  } while (r.collinear);
  const res = r;
  const p = pts.map(([x, y]) => `(${x.toTex()},\\, ${y.toTex()})`).join(',\\; ');
  return {
    kind: 'area',
    question: `**مثال مشابه (إثرائي، ليس من الكتاب):** أوجد مساحة المثلث الذي رؤوسه $${p}$ (بالوحدات المربعة).\nاكتب إجابتك أو اطلب **تلميحًا**.`,
    hints: [
      'كوِّن محدِّدة من النوع $3\\times 3$: كل صف فيه $x$ ثم $y$ ثم العدد 1.',
      `قيمة المحدِّدة تساوي $${res.det.toTex()}$. ماذا نفعل بها لنحصل على المساحة؟`,
    ],
    hintsGiven: 0,
    solution: `${stepsText(res.steps)}\n\n**المساحة:** $${res.area.toTex()}$ وحدة مربعة`,
    check: (raw) => {
      const [v] = numbersIn(raw);
      if (!v) return null;
      if (v.equals(res.area)) return { ok: true, text: `إجابة صحيحة! المساحة $${res.area.toTex()}$ وحدة مربعة` };
      let why = 'راجع حساب المحدِّدة.';
      if (v.equals(res.det.abs())) why = 'نسيت الضرب في $\\tfrac{1}{2}$.';
      else if (v.isNegative() && v.abs().equals(res.area)) why = 'المساحة لا تكون سالبة؛ خذ **القيمة المطلقة**.';
      else if (v.equals(res.det.abs().mul(R(2)))) why = 'يبدو أنك ضربت في 2 بدل القسمة على 2.';
      return { ok: false, text: `ليست صحيحة بعد. ${why}` };
    },
  };
}

function newCramer(): Pending {
  let C: Matrix;
  let sol: Rational[];
  do {
    C = [
      [R(nz(-7, 7)), R(nz(-7, 7))],
      [R(nz(-7, 7)), R(nz(-7, 7))],
    ];
    sol = [R(nz(-6, 6)), R(randInt(-6, 6))];
  } while (C[0][0].mul(C[1][1]).sub(C[1][0].mul(C[0][1])).isZero());
  const rhs = C.map((row) => row[0].mul(sol[0]).add(row[1].mul(sol[1])));
  const res = cramer(C, rhs, ['x', 'y']);
  const sys = C.map((r, i) => equationTex(r, rhs[i], ['x', 'y'])).join('\\\\');
  return {
    kind: 'cramer',
    question: `**مثال مشابه (إثرائي، ليس من الكتاب):** استعمل قاعدة كرامر لحل النظام\n$$\\begin{gathered}${sys}\\end{gathered}$$\nاكتب إجابتك هكذا: x = … , y = … أو اطلب **تلميحًا**.`,
    hints: [
      `مصفوفة المعاملات هي $C = ${bmatrix(C)}$. احسب $|C|$ أولًا وتأكد أنها لا تساوي صفرًا.`,
      `$|C| = ${res.detC.toTex()}$. الآن استبدل عمود معاملات $x$ بعمود الثوابت واحسب المحدِّدة الجديدة، ثم اقسم على $|C|$.`,
    ],
    hintsGiven: 0,
    solution: `${stepsText(res.steps)}\n\n**الحل:** $x = ${res.solution![0].toTex()}$، $y = ${res.solution![1].toTex()}$\n\n**التحقق:**\n\n${stepsText(res.checks)}`,
    check: (raw) => {
      const nums = numbersIn(raw);
      if (nums.length < 2) return null;
      const [x, y] = nums;
      const [sx, sy] = res.solution!;
      if (x.equals(sx) && y.equals(sy)) return { ok: true, text: `إجابة صحيحة! $(x, y) = (${sx.toTex()},\\, ${sy.toTex()})$` };
      if (x.equals(sy) && y.equals(sx)) return { ok: false, text: 'القيمتان صحيحتان لكنك بدّلت بين x و y. تذكّر: لإيجاد x نستبدل **العمود الأول** (معاملات x).' };
      if (x.equals(sx)) return { ok: false, text: 'قيمة x صحيحة 👍 راجع قيمة y: استبدل **العمود الثاني** بعمود الثوابت.' };
      if (y.equals(sy)) return { ok: false, text: 'قيمة y صحيحة 👍 راجع قيمة x: استبدل **العمود الأول** بعمود الثوابت.' };
      if (x.equals(sx.neg()) && y.equals(sy.neg())) return { ok: false, text: 'الإشارتان معكوستان؛ راجع إشارة $|C|$ أو ترتيب الطرح في المحدِّدات.' };
      return { ok: false, text: 'ليست صحيحة بعد. عوّض قيمتيك في المعادلتين لتتأكد بنفسك، أو اطلب تلميحًا.' };
    },
  };
}

const GENERATORS: Record<Topic, () => Pending> = { det2: newDet2, det3: newDet3, area: newArea, cramer: newCramer };

/* ------------------------------------------------------------------ */
/* Explanations (from the book, lesson 2-4)                            */
/* ------------------------------------------------------------------ */

const EXPLAIN: Record<string, { topic?: Topic; text: string }> = {
  det2: {
    topic: 'det2',
    text: `**محدِّدة الدرجة الثانية** (ص 83)\n\nلكل مصفوفة مربعة عدد يسمى محدِّدتها. للمصفوفة $\\begin{bmatrix} a & b \\\\ c & d\\end{bmatrix}$:\n$$\\begin{vmatrix} a & b \\\\ c & d\\end{vmatrix} = ad - cb$$\n- **القطر الرئيس** من أعلى اليسار إلى أسفل اليمين: $a$ و $d$.\n- **القطر الآخر**: $c$ و $b$.\n- نضرب عنصري كل قطر، ثم نطرح ناتج القطر الآخر من ناتج القطر الرئيس.\n\n**مثال 1a من الكتاب:** $\\begin{vmatrix} 5 & -4 \\\\ 8 & 9\\end{vmatrix} = 5(9) - 8(-4) = 45 + 32 = 77$`,
  },
  det3: {
    topic: 'det3',
    text: `**قاعدة الأقطار لمحدِّدة الدرجة الثالثة** (ص 84)\n\n- **الخطوة 1:** أعد كتابة العمودين الأول والثاني على يمين المحدِّدة.\n- **الخطوة 2:** ارسم ثلاثة أقطار نازلة، واضرب عناصر كل قطر، ثم اجمع النواتج.\n- **الخطوة 3:** ارسم ثلاثة أقطار صاعدة، واضرب عناصر كل قطر، ثم اجمع النواتج.\n- **الخطوة 4:** اطرح مجموع الصاعدة من مجموع النازلة.\n\nفي **مثال 2**: مجموع النازلة $219$ ومجموع الصاعدة $312$، إذن $|A| = 219 - 312 = -93$.\n\nوهناك طريقة ثانية: **الفك باستعمال المحدِّدات الصغرى** مع الإشارات $+\\;-\\;+$.`,
  },
  expand: {
    topic: 'det3',
    text: `**الفك باستعمال محدِّدات الدرجة الثانية** (ص 84)\n$$|A| = a\\begin{vmatrix} e & f \\\\ h & i \\end{vmatrix} - b\\begin{vmatrix} d & f \\\\ g & i \\end{vmatrix} + c\\begin{vmatrix} d & e \\\\ g & h \\end{vmatrix}$$\n- لكل عنصر في الصف الأول نحذف صفه وعموده، فتبقى محدِّدة $2\\times 2$ تسمى **المحدِّدة الصغرى**.\n- الإشارات تتبادل: موجب، سالب، موجب.\n\nفي مثال 2: $4(-12) - (-8)(-3) + 3(-7) = -48 - 24 - 21 = -93$، نفس الناتج بقاعدة الأقطار.`,
  },
  area: {
    topic: 'area',
    text: `**مساحة المثلث** (ص 85)\n\nإذا كانت رؤوس المثلث $(a, b)$ و $(c, d)$ و $(e, f)$ فإن:\n$$A = \\frac{1}{2}\\left|\\,\\begin{vmatrix} a & b & 1 \\\\ c & d & 1 \\\\ e & f & 1\\end{vmatrix}\\,\\right|$$\n- كل صف = إحداثيا نقطة ثم العدد 1.\n- نأخذ **القيمة المطلقة** لأن المحدِّدة قد تكون سالبة (حسب ترتيب الرؤوس)، والمساحة لا تكون سالبة.\n\n**مثال 3:** الرؤوس $(0,0)$ و $(4,12)$ و $(-2,8)$: المحدِّدة $56$، والمساحة $\\tfrac12|56| = 28$ كيلومترًا مربعًا.`,
  },
  cramer: {
    topic: 'cramer',
    text: `**قاعدة كرامر** (ص 86–87)\n\nللنظام $ax + by = m$ و $fx + gy = n$، مصفوفة المعاملات $C = \\begin{bmatrix} a & b \\\\ f & g\\end{bmatrix}$، فإذا كانت $|C| \\neq 0$:\n$$x = \\frac{\\begin{vmatrix} m & b \\\\ n & g\\end{vmatrix}}{|C|},\\qquad y = \\frac{\\begin{vmatrix} a & m \\\\ f & n\\end{vmatrix}}{|C|}$$\n- لإيجاد $x$: استبدل **عمود معاملات x** بعمود الثوابت.\n- لإيجاد $y$: استبدل **عمود معاملات y** بعمود الثوابت.\n\n**مثال 4:** $5x - 6y = 15$ و $3x + 4y = -29$: $|C| = 38$، إذن $x = \\tfrac{-114}{38} = -3$ و $y = \\tfrac{-190}{38} = -5$.`,
  },
  when: {
    topic: 'cramer',
    text: `**متى نستعمل قاعدة كرامر؟**\n\n- عندما يكون عدد المعادلات مساويًا لعدد المتغيرات (فتكون مصفوفة المعاملات مربعة).\n- وعندما $|C| \\neq 0$، لأننا نقسم على $|C|$.\n\nإذا كانت $|C| = 0$ فإن للنظام إما **عدد لا نهائي من الحلول** أو **لا يوجد له حل**، ولا يمكن استعمال القاعدة. جرّب في صفحة الحل النظام $x + 2y = 3$ و $2x + 4y = 6$ (إثرائي) ولاحظ ما يحدث.`,
  },
  abs: {
    topic: 'area',
    text: `**لماذا القيمة المطلقة في قانون المساحة؟**\n\nإشارة المحدِّدة تعتمد على **ترتيب** الرؤوس: إذا بدّلت رأسين تتغير الإشارة ويبقى المقدار نفسه. المساحة مقدار موجب دائمًا، لذلك نأخذ $|\\,\\cdot\\,|$ ثم نضرب في $\\tfrac12$.\n\nوإذا كانت المحدِّدة **صفرًا** فالنقاط الثلاث على استقامة واحدة ولا يتكون مثلث.`,
  },
  mistakes: {
    text: `**أخطاء شائعة في هذا الدرس:**\n\n- طرح القطر الرئيس من الآخر (الصحيح: الرئيس − الآخر).\n- إهمال إشارة السالب: $8(-4) = -32$، وطرحه يعني $+32$.\n- نسيان إعادة كتابة العمودين الأول والثاني في قاعدة الأقطار.\n- نسيان $\\tfrac12$ أو القيمة المطلقة في المساحة.\n- استبدال **صف** بدل **عمود** في قاعدة كرامر.\n- استعمال قاعدة كرامر عندما $|C| = 0$.\n\nاطلب **مثالًا مشابهًا** وسأحلل لك خطأك إن وقع.`,
  },
  why: {
    text: `**ما فائدة المحدِّدات؟**\n\n- تخبرنا هل للنظام حل وحيد ($|C| \\neq 0$) أم لا.\n- تعطي حلول النظام مباشرة بقاعدة كرامر.\n- تحسب مساحة مثلث من إحداثيات رؤوسه، من خريطة أو مخطط (ص 85).`,
  },
};

const HELP = `أنا **أ. سلطان**، وأعمل في هذا الدرس بدون إنترنت. أستطيع أن:\n\n- أشرح: محدِّدة الدرجة الثانية، قاعدة الأقطار، الفك، مساحة المثلث، قاعدة كرامر.\n- أعطيك **مثالًا مشابهًا** وأتحقق من إجابتك وأحلل خطأك.\n- أعطيك **تلميحًا** قبل الحل.\n- أحسب أي محدِّدة أو نظام تكتبه: مثلًا اكتب \`2 3; 4 5\` لمحدِّدة، أو \`5 -6 15; 3 4 -29\` لنظام (آخر عمود = الثوابت).\n- وللجواب السريع فقط: [الحاسبة السريعة](${CALC_URL}).`;

/* ------------------------------------------------------------------ */
/* Router                                                              */
/* ------------------------------------------------------------------ */

const K = {
  similar: ['مثال مشابه', 'مثال اخر', 'مثالا', 'مثال جديد', 'تمرين', 'سوال جديد', 'اختبرني', 'مساله جديده', 'similar'],
  hint: ['تلميح', 'ساعدني', 'hint', 'مساعده'],
  solution: ['الحل', 'الاجابه', 'اعطني الجواب', 'اظهر', 'solution'],
  det3: ['الاقطار', 'الثالثه', '3×3', '3x3'],
  expand: ['الفك', 'التوسيع', 'الصغري', 'المحددات الصغري'],
  det2: ['الثانيه', '2×2', '2x2', 'القطر الرئيس', 'محدده'],
  area: ['مساحه', 'مثلث', 'رووس'],
  when: ['متي', 'شرط', 'لا تنطبق', 'تساوي صفر', 'صفر'],
  cramer: ['كرامر', 'كريمر', 'نظام', 'معادلات', 'cramer'],
  abs: ['مطلقه', 'سالبه', 'السالب'],
  mistakes: ['خطا', 'اخطاء', 'غلط'],
  why: ['فايده', 'لماذا ندرس', 'استخدام', 'تطبيق'],
  hello: ['مرحبا', 'السلام', 'اهلا', 'هلا', 'hi', 'hello'],
  calc: ['حاسبه', 'الحاسبه', 'اله حاسبه', 'calculator', 'جواب سريع', 'الجواب بسرعه', 'صفحه الحل', 'حل سوالي', 'حل سؤالي', 'حل سوال'],
};

/** Intents that must always be answered by the exact engine (never sent to an AI). */
export function isEngineIntent(input: string, state: LocalState): boolean {
  const t = normalize(input);
  if (parseGrid(input)) return true;
  if (!state.pending && looseNumbersReply(input, t)) return true;
  if (has(t, K.similar)) return true;
  if (state.pending && (has(t, K.hint) || has(t, K.solution) || looksLikeAnswer(input))) return true;
  return false;
}

export function localReply(input: string, state: LocalState): LocalReply {
  const t = normalize(input);

  // 0. Thanks and greetings get a short, polite reply
  if (t.length < 40 && !/\d/.test(t)) {
    if (has(t, ['شكرا', 'مشكور', 'يعطيك العافيه', 'تسلم', 'جزاك الله', 'thanks', 'thank you'])) {
      return { text: 'العفو، هذا واجبي. إذا احتجت أي شرح ثاني في الدرس فأنا موجود.', state, exact: false };
    }
    if (/^(السلام عليكم|مرحبا|اهلا|هلا|هاي|hi|hello)/.test(t)) {
      return { text: 'أهلًا بك! اسألني عن أي جزء في درس المحدِّدات وقاعدة كرامر، وأشرحه لك خطوة خطوة.', state, exact: false };
    }
  }

  // 1. Matrix or system typed directly
  const grid = parseGrid(input);
  if (grid) return { text: solveGrid(grid), state, exact: true };

  // 2. Practice flow
  if (has(t, K.similar)) {
    let topic = state.topic ?? 'det2';
    if (has(t, ['كرامر', 'نظام'])) topic = 'cramer';
    else if (has(t, ['مثلث', 'مساحه'])) topic = 'area';
    else if (has(t, ['الثالثه', '3×3', 'الاقطار'])) topic = 'det3';
    else if (has(t, ['الثانيه', '2×2'])) topic = 'det2';
    const p = GENERATORS[topic]();
    return { text: p.question, state: { topic, pending: p }, exact: true };
  }
  if (state.pending) {
    const p = state.pending;
    if (has(t, K.hint)) {
      if (p.hintsGiven >= p.hints.length) {
        return { text: 'أعطيتك كل التلميحات. حاول مرة أخرى، أو اكتب **الحل** لأعرضه خطوة بخطوة.', state, exact: true };
      }
      const next = { ...p, hintsGiven: p.hintsGiven + 1 };
      return { text: `**تلميح ${next.hintsGiven}:** ${p.hints[p.hintsGiven]}`, state: { ...state, pending: next }, exact: true };
    }
    if (has(t, K.solution)) {
      return { text: `**الحل خطوة بخطوة:**\n\n${p.solution}\n\nاطلب **مثالًا مشابهًا** لتتدرب مرة أخرى.`, state: { topic: state.topic }, exact: true };
    }
    const verdict = looksLikeAnswer(input) ? p.check(input) : null;
    if (verdict) {
      return {
        text: verdict.ok ? `${verdict.text}\n\nهل تريد **مثالًا مشابهًا** آخر؟` : `${verdict.text}\n\nحاول مرة أخرى، أو اطلب **تلميحًا**.`,
        state: verdict.ok ? { topic: state.topic } : state,
        exact: true,
      };
    }
  }

  // 3. Numbers written inside a sentence
  const loose = looseNumbersReply(input, t);
  if (loose) return { text: loose, state, exact: true };

  // 4. The quick calculator page
  if (has(t, K.calc)) {
    return {
      text: `افتح [صفحة الحل](${CALC_URL}): اكتب سؤالك كما هو (أرقامًا أو معادلات)، ثم امش في الحل خطوة خطوة، أو اطلب الجواب فقط.\n\nويمكنك أيضًا كتابة الأرقام هنا، مثل \`5 -4; 8 9\`.`,
      state,
      exact: false,
    };
  }

  // 5. Explanations (most specific first)
  const order: (keyof typeof EXPLAIN)[] = ['mistakes', 'abs', 'when', 'expand', 'area', 'cramer', 'det3', 'why', 'det2'];
  for (const key of order) {
    if (has(t, K[key as keyof typeof K])) {
      const e = EXPLAIN[key];
      return { text: `${e.text}\n\nهل تريد **مثالًا مشابهًا** للتدرّب؟`, state: { ...state, topic: e.topic ?? state.topic }, exact: false };
    }
  }
  if (has(t, K.hello)) return { text: `أهلًا بك.\n\n${HELP}`, state, exact: false };

  return { text: OVERVIEW, state, exact: false };
}

export const WELCOME = `مرحبًا بك، معك **الأستاذ سلطان**، المساعد الذكي الخاص بسيف.\n\nكيف يمكنني مساعدتك؟`;

export const CHIPS: { label: string; prompt: string }[] = [
  { label: 'اشرح محدِّدة 2×2', prompt: 'اشرح لي محددة الدرجة الثانية' },
  { label: 'قاعدة الأقطار', prompt: 'اشرح قاعدة الأقطار لمحددة الدرجة الثالثة' },
  { label: 'متى نستعمل كرامر؟', prompt: 'متى نستعمل قاعدة كرامر؟' },
  { label: 'مثال مشابه', prompt: 'أعطني مثال مشابه' },
  { label: 'تلميح', prompt: 'أعطني تلميح' },
  { label: 'لماذا القيمة المطلقة؟', prompt: 'لماذا نأخذ القيمة المطلقة في مساحة المثلث؟' },
  { label: 'أخطاء شائعة', prompt: 'ما الأخطاء الشائعة؟' },
  { label: 'حلّ سؤالك', prompt: 'أريد صفحة الحل' },
];
