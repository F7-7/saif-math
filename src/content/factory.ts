import type { Level, NumericChallenge } from '../components/Challenge';
import { cramer, det, det2Steps, det3Diagonal, det3Expansion, equationTex, triangleArea, vmatrix } from '../math/engine';
import { R, Rational, toMatrix } from '../math/rational';
import type { BookSystem } from './book';

export const sysTex = (s: BookSystem) => {
  const C = toMatrix(s.coeffs);
  const rhs = s.rhs.map((v) => R(v));
  return `\\begin{aligned} ${C.map((r, i) => equationTex(r, rhs[i], s.vars).replace('=', '&=')).join(' \\\\ ')} \\end{aligned}`;
};

export function solveSystem(s: BookSystem) {
  return cramer(
    toMatrix(s.coeffs),
    s.rhs.map((v) => R(v)),
    s.vars,
  );
}

export function detChallenge(
  id: string,
  m: string[][],
  opts: { source?: string; level?: Level; extra?: boolean; prompt?: string },
): NumericChallenge {
  const M = toMatrix(m);
  const is3 = M.length === 3;
  return {
    id,
    kind: 'numeric',
    level: opts.level,
    source: opts.source,
    extra: opts.extra,
    prompt: opts.prompt ?? 'أوجد قيمة المحدِّدة:',
    tex: vmatrix(M),
    matrix: m,
    fields: [{ label: 'قيمة المحدِّدة', answer: det(M) }],
    hints: is3
      ? [
          'أعد كتابة العمودين الأول والثاني عن يمين المحدِّدة، ثم اضرب على الأقطار.',
          'اجمع نواتج الأقطار النازلة، واجمع نواتج الأقطار الصاعدة، ثم اطرح المجموع الثاني من الأول.',
        ]
      : [
          'القانون: (القطر الرئيس) − (القطر الآخر)، أي $ad - cb$.',
          'انتبه للإشارات: طرح عدد سالب يعني جمعه.',
        ],
    solution: () => {
      if (!is3) return { steps: det2Steps(M).steps };
      const diag = det3Diagonal(M).steps;
      const exp = det3Expansion(M).steps;
      return {
        steps: [
          ...diag,
          { ...exp[0], title: 'للتأكد: الطريقة الثانية — ' + exp[0].title },
          ...exp.slice(1),
        ],
      };
    },
  };
}

export function systemChallenge(
  id: string,
  s: BookSystem,
  opts: { source?: string; level?: Level; extra?: boolean; prompt?: string; explain?: string },
): NumericChallenge {
  const r = solveSystem(s);
  if (!r.solution) throw new Error(`System ${id} has no unique solution`);
  return {
    id,
    kind: 'numeric',
    level: opts.level,
    source: opts.source,
    extra: opts.extra,
    prompt: opts.prompt ?? 'استعمل قاعدة كرامر لحل النظام:',
    tex: sysTex(s),
    fields: s.vars.map((v, i) => ({ label: v, answer: r.solution![i] })),
    explain: opts.explain,
    hints: [
      'ابدأ بحساب محدِّدة مصفوفة المعاملات |C|، وتأكد أنها لا تساوي صفرًا.',
      `لإيجاد ${s.vars[0]}: ضع عمود الثوابت مكان عمود معاملات ${s.vars[0]}، احسب المحدِّدة، ثم اقسم على |C|.`,
      r.solution.some((x) => !x.isInteger())
        ? 'الحل هنا كسري؛ يمكنك كتابته في صورة كسر مثل 23/22.'
        : 'بعد الحل عوّض القيم في المعادلات الأصلية للتحقق.',
    ],
    solution: () => ({ steps: r.steps, checks: r.checks }),
  };
}

export function triangleChallenge(
  id: string,
  pts: [string, string][],
  opts: { source?: string; level?: Level; prompt: string; unit?: string; scale?: Rational; scaleNote?: string },
): NumericChallenge {
  const P = pts.map(([x, y]) => [R(x), R(y)] as [Rational, Rational]);
  const t = triangleArea(P[0], P[1], P[2]);
  const scale = opts.scale ?? Rational.ONE;
  const answer = t.area.mul(scale);
  return {
    id,
    kind: 'numeric',
    level: opts.level,
    source: opts.source,
    prompt: opts.prompt,
    fields: [{ label: 'المساحة', answer }],
    unit: opts.unit,
    hints: [
      'اكتب الرؤوس صفوفًا في محدِّدة 3×3 عمودها الثالث 1.',
      'المساحة = ½ × القيمة المطلقة للمحدِّدة.',
      ...(opts.scaleNote ? [opts.scaleNote] : []),
    ],
    solution: () => ({
      steps: opts.scaleNote
        ? [
            ...t.steps,
            {
              title: 'نحوّل إلى المساحة الحقيقية',
              why: opts.scaleNote,
              tex: `${t.area.toTex()} \\times ${scale.toTex()} = ${answer.toTex()}${answer.toExactDecimal() && !answer.isInteger() ? ` = ${answer.toExactDecimal()}` : ''}`,
            },
          ]
        : t.steps,
    }),
  };
}
