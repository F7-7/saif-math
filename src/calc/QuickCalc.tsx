import { ArrowRight, BookOpen, Eraser, ListOrdered } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Tex } from '../components/Tex';
import { EXAMPLE_1A, EXAMPLE_2, EXAMPLE_4, EXAMPLE_5 } from '../content/book';
import { cramer, det2, det3Diagonal } from '../math/engine';
import { Rational } from '../math/rational';

const BASE = import.meta.env.BASE_URL;
const ROW_CHOICES = [2, 3] as const;
const COL_CHOICES = [2, 3, 4] as const;
const VARS = ['x', 'y', 'z'];

/** Book examples for each valid shape, so «مثال» shows a real answer at once. */
const EXAMPLES: Record<string, { cells: string[][]; label: string }> = {
  '2x2': { cells: EXAMPLE_1A.map((r) => [...r]), label: 'مثال 1 (a) — ص 83' },
  '3x3': { cells: EXAMPLE_2.map((r) => [...r]), label: 'مثال 2 — ص 84' },
  '2x3': { cells: EXAMPLE_4.coeffs.map((r, i) => [...r, EXAMPLE_4.rhs[i]]), label: 'مثال 4 — ص 86' },
  '3x4': { cells: EXAMPLE_5.coeffs.map((r, i) => [...r, EXAMPLE_5.rhs[i]]), label: 'مثال 5 — ص 87' },
};

const blank = (r: number, c: number) => Array.from({ length: r }, () => Array.from({ length: c }, () => ''));

/** Fraction plus its exact decimal when that helps: 11/4 = 2.75. */
const show = (v: Rational) => {
  const dec = v.isInteger() ? null : v.toExactDecimal();
  return `${v.toTex()}${dec ? ` = ${dec}` : ''}`;
};

type Answer =
  | { kind: 'empty' }
  | { kind: 'invalid'; cells: string[] }
  | { kind: 'shape' }
  | { kind: 'det'; tex: string; detail: string }
  | { kind: 'system'; parts: string[]; detail: string }
  | { kind: 'singular'; detail: string };

function solve(rows: number, cols: number, cells: string[][]): Answer {
  if (cols !== rows && cols !== rows + 1) return { kind: 'shape' };
  if (cells.some((r) => r.some((v) => v.trim() === ''))) return { kind: 'empty' };
  const bad: string[] = [];
  const m = cells.map((r, i) =>
    r.map((v, j) => {
      const p = Rational.parse(v);
      if (!p) bad.push(`الصف ${i + 1}، العمود ${j + 1}`);
      return p ?? Rational.ZERO;
    }),
  );
  if (bad.length) return { kind: 'invalid', cells: bad };

  if (cols === rows) {
    if (rows === 2) {
      const [[a, b], [c, d]] = m;
      return {
        kind: 'det',
        tex: `|A| = ${show(det2(m))}`,
        detail: `${a.toTex()}(${d.toTex()}) - ${c.toTex()}(${b.toTex()})`,
      };
    }
    const r = det3Diagonal(m);
    return { kind: 'det', tex: `|A| = ${show(r.value)}`, detail: `${r.sumDown.toTexParen()} - ${r.sumUp.toTexParen()}` };
  }

  const C = m.map((r) => r.slice(0, rows));
  const rhs = m.map((r) => r[rows]);
  const res = cramer(C, rhs, VARS.slice(0, rows));
  if (!res.solution) {
    return {
      kind: 'singular',
      detail: res.kind === 'none' ? 'المعادلات متناقضة: لا يوجد حل.' : 'المعادلات غير مستقلة: عدد لانهائي من الحلول.',
    };
  }
  return {
    kind: 'system',
    parts: res.solution.map((v, i) => `${VARS[i]} = ${show(v)}`),
    detail: `|C| = ${res.detC.toTex()}`,
  };
}

export function QuickCalc() {
  const uid = useId();
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(2);
  const [cells, setCells] = useState(() => blank(2, 2));
  const [exampleLabel, setExampleLabel] = useState<string | null>(null);

  const resize = (r: number, c: number) => {
    setRows(r);
    setCols(c);
    setExampleLabel(null);
    // keep what was typed where it still fits
    setCells((old) => Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => old[i]?.[j] ?? '')));
  };

  const answer = useMemo(() => solve(rows, cols, cells), [rows, cols, cells]);
  const isSystem = cols === rows + 1;
  const example = EXAMPLES[`${rows}x${cols}`];
  const mode =
    cols === rows ? `محدِّدة ${rows}×${rows}` : isSystem ? `نظام من ${rows === 2 ? 'معادلتين' : '3 معادلات'} — العمود الأخير هو الثوابت` : null;

  const setCell = (i: number, j: number, v: string) => {
    setExampleLabel(null);
    setCells((old) => old.map((r, ri) => (ri === i ? r.map((x, ci) => (ci === j ? v : x)) : r)));
  };

  return (
    <div className="qc">
      <header className="qc-top">
        <a className="qc-back" href={BASE}>
          <ArrowRight size={18} aria-hidden="true" />
          العودة إلى الدرس
        </a>
      </header>

      <main className="qc-main">
        <h1 className="qc-title">الحاسبة السريعة</h1>
        <p className="qc-lead">اختر عدد الصفوف والأعمدة، واكتب الأرقام، فيظهر الجواب مباشرة.</p>

        <div className="qc-sizes">
          <fieldset className="qc-size">
            <legend>الصفوف</legend>
            <div className="seg">
              {ROW_CHOICES.map((r) => (
                <button key={r} type="button" aria-pressed={rows === r} onClick={() => resize(r, cols)}>
                  {r}
                </button>
              ))}
            </div>
          </fieldset>
          <span className="qc-times" aria-hidden="true">
            ×
          </span>
          <fieldset className="qc-size">
            <legend>الأعمدة</legend>
            <div className="seg">
              {COL_CHOICES.map((c) => (
                <button key={c} type="button" aria-pressed={cols === c} onClick={() => resize(rows, c)}>
                  {c}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <section className="qc-card" aria-labelledby={`${uid}-mode`}>
          <p className="qc-mode" id={`${uid}-mode`}>
            {mode ?? `مصفوفة ${rows}×${cols}`}
          </p>

          <div
            className={`qc-grid${isSystem ? ' sys' : ''}`}
            dir="ltr"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            role="group"
            aria-label="عناصر المصفوفة"
          >
            {isSystem &&
              Array.from({ length: cols }, (_, j) => (
                <span key={`h${j}`} className="qc-head" aria-hidden="true">
                  {j < rows ? VARS[j] : 'الثابت'}
                </span>
              ))}
            {cells.map((r, i) =>
              r.map((v, j) => (
                <input
                  key={`${i}-${j}`}
                  className={`mini-input${isSystem && j === rows ? ' rhs' : ''}`}
                  value={v}
                  aria-label={`الصف ${i + 1}، العمود ${j + 1}${isSystem ? (j < rows ? ` (معامل ${VARS[j]})` : ' (الثابت)') : ''}`}
                  aria-invalid={v.trim() !== '' && Rational.parse(v) === null}
                  inputMode="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="0"
                  onChange={(e) => setCell(i, j, e.target.value)}
                />
              )),
            )}
          </div>

          <div className="qc-actions">
            {example && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setCells(example.cells.map((r) => [...r]));
                  setExampleLabel(example.label);
                }}
              >
                <BookOpen size={16} aria-hidden="true" />
                مثال من الكتاب
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setCells(blank(rows, cols));
                setExampleLabel(null);
              }}
            >
              <Eraser size={16} aria-hidden="true" />
              مسح
            </button>
          </div>

          <div className={`qc-answer ${answer.kind}`} aria-live="polite">
            {answer.kind === 'empty' && <p className="qc-wait">اكتب كل الأرقام ليظهر الجواب.</p>}
            {answer.kind === 'shape' && (
              <p className="qc-wait" role="alert">
                المحدِّدة تُحسب للمصفوفة <strong>المربعة</strong> فقط (الصفوف = الأعمدة). ولحل نظام معادلات اجعل الأعمدة = الصفوف + 1، فيكون العمود الأخير هو الثوابت.
              </p>
            )}
            {answer.kind === 'invalid' && (
              <p className="qc-wait" role="alert">
                رقم غير صحيح في: {answer.cells.join('، ')}. اكتب عددًا مثل <bdi dir="ltr">-3</bdi> أو <bdi dir="ltr">3/4</bdi> أو <bdi dir="ltr">2.5</bdi>.
              </p>
            )}
            {(answer.kind === 'det' || answer.kind === 'system') && (
              <>
                <p className="qc-label">{answer.kind === 'det' ? 'قيمة المحدِّدة' : 'الحل'}</p>
                <div className="qc-result" dir="ltr">
                  {(answer.kind === 'det' ? [answer.tex] : answer.parts).map((t) => (
                    <span key={t} className="qc-part">
                      <Tex>{t}</Tex>
                    </span>
                  ))}
                </div>
                <p className="qc-detail">
                  <Tex>{answer.detail}</Tex>
                  {exampleLabel && <span className="qc-src">{exampleLabel}</span>}
                </p>
              </>
            )}
            {answer.kind === 'singular' && (
              <>
                <p className="qc-label">لا يوجد حل وحيد</p>
                <div className="qc-result">
                  <Tex>{'|C| = 0'}</Tex>
                </div>
                <p className="qc-detail">لا يمكن استعمال قاعدة كرامر. {answer.detail}</p>
              </>
            )}
          </div>
        </section>

        <a className="qc-steps" href={`${BASE}#lab`}>
          <ListOrdered size={18} aria-hidden="true" />
          تريد الحل بالخطوات؟ افتح «جرّب بنفسك» في الدرس
        </a>
      </main>
    </div>
  );
}
