import { Calculator, Grid2x2, Grid3x3, Sigma, Triangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Tex } from '../components/Tex';
import { enterToNext } from '../components/enterNext';
import { EXAMPLE_1A, EXAMPLE_2, EXAMPLE_3, EXAMPLE_4, EXAMPLE_5 } from '../content/book';
import { cramer, det2Steps, det3Diagonal, triangleArea, type Step } from '../math/engine';
import { Rational } from '../math/rational';
import type { ToolKey } from './parse';

export const TOOLS: { key: ToolKey; label: string; icon: ReactNode }[] = [
  { key: 'det2', label: 'محدِّدة 2×2', icon: <Grid2x2 size={18} aria-hidden="true" /> },
  { key: 'det3', label: 'محدِّدة 3×3', icon: <Grid3x3 size={18} aria-hidden="true" /> },
  { key: 'tri', label: 'مساحة مثلث', icon: <Triangle size={18} aria-hidden="true" /> },
  { key: 'cr2', label: 'معادلتان (x, y)', icon: <Sigma size={18} aria-hidden="true" /> },
  { key: 'cr3', label: '3 معادلات (x, y, z)', icon: <Calculator size={18} aria-hidden="true" /> },
];

/** Default inputs = textbook examples, so the lab opens on something meaningful. */
export const DEFAULTS: Record<ToolKey, string[][]> = {
  det2: EXAMPLE_1A.map((r) => [...r]),
  det3: EXAMPLE_2.map((r) => [...r]),
  tri: EXAMPLE_3.map((r) => [...r]),
  cr2: EXAMPLE_4.coeffs.map((r, i) => [...r, EXAMPLE_4.rhs[i]]),
  cr3: EXAMPLE_5.coeffs.map((r, i) => [...r, EXAMPLE_5.rhs[i]]),
};
export const SOURCES: Record<ToolKey, string> = {
  det2: 'مثال 1 (a)',
  det3: 'مثال 2',
  tri: 'مثال 3',
  cr2: 'مثال 4',
  cr3: 'مثال 5',
};

export const HELP: Record<ToolKey, string> = {
  det2: 'اكتب الأرقام الأربعة. تقبل الخانات السالب والكسر مثل 3/4 والعشري مثل 2.5.',
  det3: 'اكتب الأرقام التسعة صفًّا صفًّا.',
  tri: 'اكتب إحداثيات الرؤوس الثلاثة (x, y).',
  cr2: 'اكتب معامل x ومعامل y والرقم الذي بعد «=» في كل معادلة.',
  cr3: 'اكتب معاملات x و y و z والرقم الذي بعد «=» في كل معادلة.',
};

export interface Output {
  steps: Step[];
  checks?: Step[];
  result: ReactNode;
  warn?: string;
}

export function compute(tool: ToolKey, cells: Rational[][]): Output {
  switch (tool) {
    case 'det2': {
      const r = det2Steps(cells);
      return { steps: r.steps, result: <ResultPill label="قيمة المحدِّدة" tex={r.value.toTex()} /> };
    }
    case 'det3': {
      const d = det3Diagonal(cells);
      return {
        steps: d.steps,
        result: <ResultPill label="قيمة المحدِّدة" tex={d.value.toTex()} />,
      };
    }
    case 'tri': {
      const [a, b, c] = cells.map((r) => [r[0], r[1]] as [Rational, Rational]);
      const t = triangleArea(a, b, c);
      return {
        steps: t.steps,
        result: <ResultPill label="المساحة" tex={`${t.area.toTex()}${!t.area.isInteger() && t.area.toExactDecimal() ? `= ${t.area.toExactDecimal()}` : ''}\\ \\text{unit}^2`} />,
        warn: t.collinear ? 'المحدِّدة = 0: النقاط الثلاث على استقامة واحدة، فلا يتكوّن مثلث (المساحة صفر).' : undefined,
      };
    }
    case 'cr2':
    case 'cr3': {
      const n = tool === 'cr2' ? 2 : 3;
      const C = cells.map((r) => r.slice(0, n));
      const rhs = cells.map((r) => r[n]);
      const r = cramer(C, rhs);
      if (!r.solution) {
        return {
          steps: r.steps,
          result: <ResultPill bad label="لا يوجد حل وحيد" tex="|C| = 0" />,
          warn:
            r.kind === 'none'
              ? 'قاعدة كرامر لا تنطبق لأن |C| = 0. وعند الفحص تبيّن أن المعادلات متناقضة، فلا حل للنظام.'
              : 'قاعدة كرامر لا تنطبق لأن |C| = 0. وعند الفحص تبيّن أن المعادلات غير مستقلة، فللنظام عدد لانهائي من الحلول.',
        };
      }
      const vars = n === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
      return {
        steps: r.steps,
        checks: r.checks,
        result: (
          <ResultPill
            label="الحل"
            tex={`(${vars.join(', ')}) = (${r.solution.map((v) => v.toTex()).join(',\\ ')})`}
            note={r.solution.some((v) => !v.isInteger()) ? `≈ (${r.solution.map((v) => v.toExactDecimal() ?? v.toApprox(4)).join(', ')})` : undefined}
          />
        ),
      };
    }
  }
}

function ResultPill({ label, tex, bad, note }: { label: string; tex: string; bad?: boolean; note?: string }) {
  return (
    <div>
      <span className={`result-pill${bad ? ' bad' : ''}`}>
        {label}: <Tex>{tex}</Tex>
      </span>
      {note && (
        <p style={{ marginTop: '0.4rem', color: 'var(--ink-3)', fontSize: 'var(--fs-sm)' }}>
          تقريبًا: <bdi>{note}</bdi>
        </p>
      )}
    </div>
  );
}

export function Cell({
  value,
  onChange,
  label,
  invalid,
  last = false,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  invalid: boolean;
  /** The last box of its group: the phone keyboard shows «Done» instead of «Next». */
  last?: boolean;
}) {
  return (
    <input
      className="mini-input"
      value={value}
      aria-label={label}
      aria-invalid={invalid}
      inputMode="text"
      autoComplete="off"
      spellCheck={false}
      enterKeyHint={last ? 'done' : 'next'}
      onKeyDown={enterToNext}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

