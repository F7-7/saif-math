import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, ArrowRight, BookOpen, Eraser, Eye, Footprints, Sparkles } from 'lucide-react';
import { useId, useState } from 'react';
import { StepByStep } from '../components/StepByStep';
import { EASE_OUT } from '../components/ui';
import { Rational } from '../math/rational';
import { parseQuestion, type ToolKey } from './parse';
import { Cell, compute, DEFAULTS, HELP, SOURCES, TOOLS, type Output } from './tools';

const BASE = import.meta.env.BASE_URL;
const VARS2 = ['x', 'y'];
const VARS3 = ['x', 'y', 'z'];
/** Tap-to-try questions (numbers from the book's examples 4, 1 (a) and 3). */
const SAMPLES = ['5x - 6y = 15 , 3x + 4y = -29', '5 -4 8 9', '(0,0) (4,12) (-2,8)'];
let solveCount = 0;
const blankOf = (t: ToolKey) => DEFAULTS[t].map((r) => r.map(() => ''));

/**
 * «حلّ سؤالك»: type or paste any question from the lesson, or fill the boxes,
 * then walk the solution one step at a time.
 */
export function Solver() {
  const uid = useId();
  const [question, setQuestion] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [tool, setTool] = useState<ToolKey>('det2');
  const [inputs, setInputs] = useState<Record<ToolKey, string[][]>>(() => ({
    det2: blankOf('det2'),
    det3: blankOf('det3'),
    tri: blankOf('tri'),
    cr2: blankOf('cr2'),
    cr3: blankOf('cr3'),
  }));
  const [out, setOut] = useState<{ key: string; data: Output } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answerOnly, setAnswerOnly] = useState(false);

  const grid = inputs[tool];
  const label = TOOLS.find((t) => t.key === tool)!.label;

  const run = (t: ToolKey, cells: string[][]) => {
    const parsed = cells.map((r) => r.map((v) => Rational.parse(v)));
    if (parsed.some((r) => r.some((v) => v === null))) {
      setError('هناك خانة فارغة أو رقم غير صحيح. اكتب أرقامًا مثل ‎-7‎ أو ‎3/4‎ أو ‎2.5‎.');
      setOut(null);
      return;
    }
    setError(null);
    setAnswerOnly(false);
    // a fresh key every time, so solving again starts the walk from the first step
    setOut({ key: `${t}-${cells.flat().join('|')}-${++solveCount}`, data: compute(t, parsed as Rational[][]) });
  };

  const fill = (t: ToolKey, cells: string[][], solveNow = true) => {
    setTool(t);
    setInputs((o) => ({ ...o, [t]: cells.map((r) => [...r]) }));
    if (solveNow) run(t, cells);
    else setOut(null);
  };

  const read = (q: string) => {
    const r = parseQuestion(q);
    if (!r.ok) {
      setNote({ ok: false, text: r.reason });
      return;
    }
    setNote({ ok: true, text: `فهمت: ${TOOLS.find((t) => t.key === r.tool)!.label}. راجع الأرقام تحت، ثم امش في الحل.` });
    fill(r.tool, r.cells);
  };
  const readQuestion = () => read(question);

  const setCell = (r: number, c: number, v: string) => {
    setInputs((old) => ({ ...old, [tool]: old[tool].map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) }));
    setOut(null);
    setError(null);
  };

  const invalid = (v: string) => v.trim() !== '' && Rational.parse(v) === null;

  return (
    <div className="qc">
      <header className="qc-top">
        <a className="qc-back" href={BASE}>
          <ArrowRight size={18} aria-hidden="true" />
          العودة إلى الدرس
        </a>
      </header>

      <main className="solver">
        <h1 className="qc-title">حلّ سؤالك</h1>
        <p className="qc-lead">اكتب السؤال كما هو، أو اختر نوعه واكتب الأرقام. بعدها امش في الحل خطوة خطوة.</p>

        <section className="ask" aria-labelledby={`${uid}-ask`}>
          <label className="ask-label" id={`${uid}-ask`} htmlFor={`${uid}-q`}>
            <Sparkles size={18} aria-hidden="true" />
            اكتب سؤالك
          </label>
          <textarea
            id={`${uid}-q`}
            className="ask-box"
            dir="auto"
            rows={3}
            value={question}
            placeholder="اكتب السؤال أو الصقه هنا"
            onChange={(e) => {
              setQuestion(e.target.value);
              setNote(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) readQuestion();
            }}
          />
          <div className="ask-examples">
            <span>أمثلة:</span>
            {SAMPLES.map((q) => (
              <button
                key={q}
                type="button"
                className="ask-sample"
                onClick={() => {
                  setQuestion(q);
                  read(q);
                }}
              >
                <bdi dir="ltr">{q}</bdi>
              </button>
            ))}
          </div>
          <div className="ask-row">
            <button type="button" className="btn btn-primary" onClick={readQuestion}>
              حلّ السؤال
            </button>
            {note && (
              <p className={`ask-note${note.ok ? ' ok' : ''}`} role={note.ok ? 'status' : 'alert'}>
                {note.text}
              </p>
            )}
          </div>
        </section>

        <div className="lab-shell">
          <div className="lab-tabs" role="tablist" aria-label="نوع السؤال">
            {TOOLS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`${uid}-tab-${t.key}`}
                aria-selected={tool === t.key}
                aria-controls={`${uid}-panel`}
                onClick={() => {
                  setTool(t.key);
                  setOut(null);
                  setError(null);
                }}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          <div className="lab-body" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${tool}`}>
            <div className="lab-input">
              <h2 className="lab-h">{label}</h2>
              <p className="hint-text">{HELP[tool]}</p>

              {(tool === 'det2' || tool === 'det3') && (
                <div className="matrix-input" style={{ gridTemplateColumns: `repeat(${grid.length}, auto)` }}>
                  {grid.map((row, r) =>
                    row.map((v, c) => <Cell key={`${r}-${c}`} value={v} label={`الصف ${r + 1}، العمود ${c + 1}`} invalid={invalid(v)} onChange={(x) => setCell(r, c, x)} />),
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
                    const vars = tool === 'cr2' ? VARS2 : VARS3;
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
                <button type="button" className="btn btn-primary btn-lg" onClick={() => run(tool, grid)}>
                  <Footprints size={20} aria-hidden="true" />
                  حلّ خطوة خطوة
                </button>
              </div>
              <div className="btn-row" style={{ marginTop: '0.6rem' }}>
                <button type="button" className="btn btn-sm btn-soft" onClick={() => fill(tool, DEFAULTS[tool])}>
                  <BookOpen size={16} aria-hidden="true" />
                  {SOURCES[tool]} من الكتاب
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => fill(tool, blankOf(tool), false)}>
                  <Eraser size={16} aria-hidden="true" />
                  مسح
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
                    {out.data.warn && (
                      <div className="note warn">
                        <AlertTriangle size={18} aria-hidden="true" />
                        <p>{out.data.warn}</p>
                      </div>
                    )}
                    {answerOnly ? (
                      out.data.result
                    ) : (
                      <button type="button" className="btn btn-sm btn-ghost peek" onClick={() => setAnswerOnly(true)}>
                        <Eye size={16} aria-hidden="true" />
                        أظهر الجواب فقط
                      </button>
                    )}
                    <p className="walk-tip">فكّر في كل خطوة قبل أن تضغط «الخطوة التالية».</p>
                    <StepByStep steps={out.data.steps} checks={out.data.checks} result={out.data.result} initial={0} />
                  </motion.div>
                ) : (
                  <motion.div key="empty" className="lab-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <Footprints size={36} aria-hidden="true" style={{ color: 'var(--blue-400)' }} />
                    <p>
                      اكتب الأرقام ثم اضغط <strong>حلّ خطوة خطوة</strong>، أو جرّب {SOURCES[tool]} من الكتاب.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
