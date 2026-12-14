import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, BookOpen, Calculator, Eraser, Grid2x2, Grid3x3, Shuffle, Sigma, Triangle } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { EASE_OUT, Reveal, SectionHead } from '../components/ui';
import { EXAMPLE_1A, EXAMPLE_2, EXAMPLE_3, EXAMPLE_4, EXAMPLE_5 } from '../content/book';
import { cramer, det2Steps, det3Diagonal, det3Expansion, triangleArea, type Step } from '../math/engine';
import { Rational } from '../math/rational';
import { CALC_URL } from '../tutor/local';

type ToolKey = 'det2' | 'det3' | 'tri' | 'cr2' | 'cr3';

const TOOLS: { key: ToolKey; label: string; icon: ReactNode }[] = [
  { key: 'det2', label: 'محدِّدة 2×2', icon: <Grid2x2 size={18} aria-hidden="true" /> },
  { key: 'det3', label: 'محدِّدة 3×3', icon: <Grid3x3 size={18} aria-hidden="true" /> },
  { key: 'tri', label: 'مساحة مثلث', icon: <Triangle size={18} aria-hidden="true" /> },
  { key: 'cr2', label: 'كرامر: متغيران', icon: <Sigma size={18} aria-hidden="true" /> },
  { key: 'cr3', label: 'كرامر: 3 متغيرات', icon: <Calculator size={18} aria-hidden="true" /> },
];

/** Default inputs = textbook examples, so the lab opens on something meaningful. */
const DEFAULTS: Record<ToolKey, string[][]> = {
  det2: EXAMPLE_1A.map((r) => [...r]),
  det3: EXAMPLE_2.map((r) => [...r]),
  tri: EXAMPLE_3.map((r) => [...r]),
  cr2: EXAMPLE_4.coeffs.map((r, i) => [...r, EXAMPLE_4.rhs[i]]),
  cr3: EXAMPLE_5.coeffs.map((r, i) => [...r, EXAMPLE_5.rhs[i]]),
};
const SOURCES: Record<ToolKey, string> = {
  det2: 'مثال 1 (a)',
  det3: 'مثال 2',
  tri: 'مثال 3',
  cr2: 'مثال 4',
  cr3: 'مثال 5',
};

const HELP: Record<ToolKey, string> = {
  det2: 'أدخل عناصر المصفوفة 2×2. تقبل الخانات الأعداد السالبة والكسور مثل 3/4 والعشرية مثل 2.5.',
  det3: 'أدخل عناصر المصفوفة 3×3. سنحسبها بقاعدة الأقطار ونتحقق بالطريقة الثانية.',
  tri: 'أدخل إحداثيات الرؤوس الثلاثة (x, y).',
  cr2: 'أدخل معاملات x و y والثابت في كل معادلة (بعد ترتيب النظام).',
  cr3: 'أدخل معاملات x و y و z والثابت في كل معادلة (بعد ترتيب النظام).',
};

interface Output {
  steps: Step[];
  checks?: Step[];
  result: ReactNode;
  warn?: string;
}

const rnd = () => String(Math.floor(Math.random() * 19) - 9);

function compute(tool: ToolKey, cells: Rational[][]): Output {
  switch (tool) {
    case 'det2': {
      const r = det2Steps(cells);
      return { steps: r.steps, result: <ResultPill label="قيمة المحدِّدة" tex={r.value.toTex()} /> };
    }
    case 'det3': {
      const d = det3Diagonal(cells);
      const e = det3Expansion(cells);
      return {
        steps: [...d.steps, { ...e.steps[0], title: 'تحقق بالطريقة الثانية: ' + e.steps[0].title }, ...e.steps.slice(1)],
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

function Cell({ value, onChange, label, invalid }: { value: string; onChange: (v: string) => void; label: string; invalid: boolean }) {
  return (
    <input
      className="mini-input"
      value={value}
      aria-label={label}
      aria-invalid={invalid}
      inputMode="text"
      autoComplete="off"
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function Lab() {
  const uid = useId();
  const [tool, setTool] = useState<ToolKey>('det2');
  const [inputs, setInputs] = useState<Record<ToolKey, string[][]>>(() => structuredClone(DEFAULTS));
  const [out, setOut] = useState<{ key: string; data: Output } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const grid = inputs[tool];
  const setCell = (r: number, c: number, v: string) => {
    setInputs((old) => ({ ...old, [tool]: old[tool].map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) }));
    setOut(null);
    setError(null);
  };

  const solve = () => {
    setTouched(true);
    const parsed = grid.map((r) => r.map((v) => Rational.parse(v)));
    if (parsed.some((r) => r.some((v) => v === null))) {
      setError('بعض الخانات فارغة أو غير صحيحة. اكتب أعدادًا مثل ‎-7‎ أو ‎3/4‎ أو ‎2.5‎.');
      setOut(null);
      return;
    }
    setError(null);
    setOut({ key: `${tool}-${grid.flat().join('|')}`, data: compute(tool, parsed as Rational[][]) });
  };

  const switchTool = (k: ToolKey) => {
    setTool(k);
    setOut(null);
    setError(null);
    setTouched(false);
  };

  const invalid = (v: string) => touched && Rational.parse(v) === null;

  return (
    <section className="section lab" id="lab" aria-labelledby="lab-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="06"
          title={<span id="lab-title">جرّب بنفسك</span>}
          en="Interactive Math Lab"
          lead="أدخل أي أعداد واضغط «حل المسألة»: يعرض المختبر القانون والتعويض وكل خطوة مع التحقق. الحسابات تتم بكسور دقيقة، فلا أخطاء تقريب."
        />
        <a className="quick-link" href={CALC_URL}>
          <Calculator size={18} aria-hidden="true" />
          تريد الجواب فقط؟ افتح الحاسبة السريعة
        </a>

        <Reveal>
          <div className="lab-shell">
            <div className="lab-tabs" role="tablist" aria-label="أدوات المختبر">
              {TOOLS.map((t) => (
                <button key={t.key} type="button" role="tab" id={`${uid}-tab-${t.key}`} aria-selected={tool === t.key} aria-controls={`${uid}-panel`} onClick={() => switchTool(t.key)}>
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>

            <div className="lab-body" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${tool}`}>
              <div className="lab-input">
                <h3>{TOOLS.find((t) => t.key === tool)!.label}</h3>
                <p className="hint-text">{HELP[tool]}</p>

                {(tool === 'det2' || tool === 'det3') && (
                  <div className="matrix-input" style={{ gridTemplateColumns: `repeat(${grid.length}, auto)` }}>
                    {grid.map((row, r) =>
                      row.map((v, c) => (
                        <Cell key={`${r}-${c}`} value={v} label={`الصف ${r + 1}، العمود ${c + 1}`} invalid={invalid(v)} onChange={(x) => setCell(r, c, x)} />
                      )),
                    )}
                  </div>
                )}

                {tool === 'tri' && (
                  <div className="pt-input">
                    {grid.map((row, r) => (
                      <div className="pt-row" key={r}>
                        <span className="lbl">{['A', 'B', 'C'][r]}</span>
                        <span>(</span>
                        <Cell value={row[0]} label={`x للرأس ${['A', 'B', 'C'][r]}`} invalid={invalid(row[0])} onChange={(x) => setCell(r, 0, x)} />
                        <span>,</span>
                        <Cell value={row[1]} label={`y للرأس ${['A', 'B', 'C'][r]}`} invalid={invalid(row[1])} onChange={(x) => setCell(r, 1, x)} />
                        <span>)</span>
                      </div>
                    ))}
                  </div>
                )}

                {(tool === 'cr2' || tool === 'cr3') && (
                  <div className="sys-input">
                    {grid.map((row, r) => {
                      const vars = tool === 'cr2' ? ['x', 'y'] : ['x', 'y', 'z'];
                      return (
                        <div className="sys-row" key={r}>
                          {vars.map((v, c) => (
                            <span key={v} style={{ display: 'contents' }}>
                              <Cell value={row[c]} label={`معامل ${v} في المعادلة ${r + 1}`} invalid={invalid(row[c])} onChange={(x) => setCell(r, c, x)} />
                              <span>
                                <i>{v}</i> {c < vars.length - 1 ? '+' : '='}
                              </span>
                            </span>
                          ))}
                          <Cell value={row[vars.length]} label={`ثابت المعادلة ${r + 1}`} invalid={invalid(row[vars.length])} onChange={(x) => setCell(r, vars.length, x)} />
                        </div>
                      );
                    })}
                  </div>
                )}

                {error && (
                  <p className="input-error" role="alert">
                    {error}
                  </p>
                )}

                <div className="btn-row" style={{ marginTop: '1.25rem' }}>
                  <button type="button" className="btn btn-primary btn-lg" onClick={solve}>
                    <Calculator size={20} aria-hidden="true" />
                    حل المسألة
                  </button>
                </div>
                <div className="btn-row" style={{ marginTop: '0.6rem' }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-soft"
                    onClick={() => {
                      setInputs((o) => ({ ...o, [tool]: structuredClone(DEFAULTS[tool]) }));
                      setOut(null);
                      setError(null);
                    }}
                  >
                    <BookOpen size={16} aria-hidden="true" />
                    {SOURCES[tool]} من الكتاب
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => {
                      setInputs((o) => ({ ...o, [tool]: o[tool].map((r) => r.map(rnd)) }));
                      setOut(null);
                      setError(null);
                    }}
                  >
                    <Shuffle size={16} aria-hidden="true" />
                    أعداد عشوائية
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => {
                      setInputs((o) => ({ ...o, [tool]: o[tool].map((r) => r.map(() => '')) }));
                      setOut(null);
                      setError(null);
                      setTouched(false);
                    }}
                  >
                    <Eraser size={16} aria-hidden="true" />
                    تفريغ
                  </button>
                </div>
              </div>

              <div className="lab-output" aria-live="polite">
                <AnimatePresence mode="wait">
                  {out ? (
                    <motion.div
                      key={out.key}
                      initial={{ opacity: 0, transform: 'translateY(10px)' }}
                      animate={{ opacity: 1, transform: 'translateY(0px)' }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE_OUT }}
                      className="stack"
                    >
                      {out.data.result}
                      {out.data.warn && (
                        <div className="note warn">
                          <AlertTriangle size={18} aria-hidden="true" />
                          <p>{out.data.warn}</p>
                        </div>
                      )}
                      <StepByStep steps={out.data.steps} checks={out.data.checks} startAll />
                    </motion.div>
                  ) : (
                    <motion.div key="empty" className="lab-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Calculator size={36} aria-hidden="true" style={{ color: 'var(--blue-400)' }} />
                      <p>
                        عدّل الأعداد كما تريد، ثم اضغط <strong>حل المسألة</strong> لتظهر الخطوات هنا.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
