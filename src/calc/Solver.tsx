import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, ArrowRight, BookOpen, Eraser, Footprints, Grid2x2, Grid3x3, Sigma, Sparkles, Triangle } from 'lucide-react';
import { Fragment, useId, useMemo, useState, type ReactNode } from 'react';
import { StepByStep } from '../components/StepByStep';
import { EASE_OUT } from '../components/ui';
import { LESSON } from '../content/book';
import { Rational } from '../math/rational';
import { parseQuestion, type ToolKey } from './parse';
import { Cell, compute, DEFAULTS, SOURCES } from './tools';

const BASE = import.meta.env.BASE_URL;
const ENTER = [0.22, 1, 0.36, 1] as const;
const NAME_WORDS = LESSON.student.split(' ');

type Kind = 'det2' | 'det3' | 'cramer' | 'tri';

/** The four things this page solves, in lesson order. */
const KINDS: { key: Kind; title: string; sub: string; icon: ReactNode }[] = [
  { key: 'det2', title: 'محدِّدة الدرجة الثانية', sub: 'مصفوفة 2×2', icon: <Grid2x2 size={26} aria-hidden="true" /> },
  { key: 'det3', title: 'محدِّدة الدرجة الثالثة', sub: 'مصفوفة 3×3', icon: <Grid3x3 size={26} aria-hidden="true" /> },
  { key: 'cramer', title: 'قاعدة كرامر', sub: 'حل معادلتين أو ثلاث', icon: <Sigma size={26} aria-hidden="true" /> },
  { key: 'tri', title: 'مساحة المثلث', sub: 'من إحداثيات الرؤوس', icon: <Triangle size={26} aria-hidden="true" /> },
];

const HELP: Record<ToolKey, string> = {
  det2: 'اكتب الأرقام الأربعة في الخانات.',
  det3: 'اكتب الأرقام التسعة صفًّا صفًّا.',
  tri: 'اكتب إحداثيات الرؤوس الثلاثة (x, y).',
  cr2: 'في كل معادلة: معامل x، ومعامل y، والرقم الذي بعد «=».',
  cr3: 'في كل معادلة: معاملات x و y و z، والرقم الذي بعد «=».',
};

const kindOf = (t: ToolKey): Kind => (t === 'cr2' || t === 'cr3' ? 'cramer' : t);
const blankOf = (t: ToolKey) => DEFAULTS[t].map((r) => r.map(() => ''));
const SAMPLES = ['5x - 6y = 15 , 3x + 4y = -29', '5 -4 8 9', '(0,0) (4,12) (-2,8)'];

/**
 * «حلّ سؤالك»: a greeting like the lesson's, then: choose the kind, fill the empty boxes,
 * the answer appears at once, and the steps open on demand one press at a time.
 */
export function Solver() {
  const uid = useId();
  const reduce = !!useReducedMotion();
  const [tool, setTool] = useState<ToolKey>('det2');
  const [inputs, setInputs] = useState<Record<ToolKey, string[][]>>(() => ({
    det2: blankOf('det2'),
    det3: blankOf('det3'),
    tri: blankOf('tri'),
    cr2: blankOf('cr2'),
    cr3: blankOf('cr3'),
  }));
  const [showSteps, setShowSteps] = useState(false);
  const [question, setQuestion] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const grid = inputs[tool];
  const kind = kindOf(tool);

  // The answer follows the boxes: as soon as every box holds a valid number, it is there.
  const state = useMemo(() => {
    const empty = grid.some((r) => r.some((v) => v.trim() === ''));
    const parsed = grid.map((r) => r.map((v) => Rational.parse(v)));
    const bad = grid.some((r, i) => r.some((v, j) => v.trim() !== '' && parsed[i][j] === null));
    if (bad) return { status: 'bad' as const };
    if (empty) return { status: 'empty' as const };
    return { status: 'ok' as const, key: `${tool}-${grid.flat().join('|')}`, data: compute(tool, parsed as Rational[][]) };
  }, [tool, grid]);

  const pick = (t: ToolKey) => {
    setTool(t);
    setShowSteps(false);
  };
  const fill = (t: ToolKey, cells: string[][]) => {
    setTool(t);
    setShowSteps(false);
    setInputs((o) => ({ ...o, [t]: cells.map((r) => [...r]) }));
  };
  const setCell = (r: number, c: number, v: string) => {
    setShowSteps(false);
    setInputs((old) => ({ ...old, [tool]: old[tool].map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) }));
  };
  const read = (q: string) => {
    const r = parseQuestion(q);
    if (!r.ok) return setNote({ ok: false, text: r.reason });
    setNote({ ok: true, text: `فهمت السؤال: ${KINDS.find((k) => k.key === kindOf(r.tool))!.title}. الجواب تحت.` });
    fill(r.tool, r.cells);
    document.getElementById(`${uid}-work`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  const invalid = (v: string) => v.trim() !== '' && Rational.parse(v) === null;

  const rise = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } }
      : {
          initial: { opacity: 0, transform: 'translateY(18px)' },
          animate: { opacity: 1, transform: 'translateY(0px)' },
          transition: { duration: 0.7, ease: ENTER, delay },
        };

  return (
    <div className="qc">
      <header className="sv-hero" aria-labelledby={`${uid}-hi`}>
        <a className="qc-back" href={BASE}>
          <ArrowRight size={18} aria-hidden="true" />
          العودة إلى الدرس
        </a>
        <div className="sv-hero-in">
          <motion.p className="welcome-eyebrow" {...rise(0.05)}>
            <span className="rule" aria-hidden="true" />
            مرحبًا بكم
          </motion.p>
          <h1 className="sv-hi" id={`${uid}-hi`}>
            <motion.span className="lead" {...rise(0.15)}>
              معكم زميلكم
            </motion.span>
            <motion.span className="name" {...rise(0.3)}>
              {NAME_WORDS.map((w, i) => (
                <Fragment key={w + i}>
                  {i > 0 && ' '}
                  {w}
                </Fragment>
              ))}
            </motion.span>
          </h1>
          <motion.p className="sv-title" {...rise(0.45)}>
            حلّال المحدِّدات
          </motion.p>
          <motion.ol className="sv-how" {...rise(0.6)}>
            <li>
              <b>1</b> اختر نوع السؤال
            </li>
            <li>
              <b>2</b> اكتب الأرقام في الخانات الفارغة
            </li>
            <li>
              <b>3</b> يظهر الجواب فورًا، والخطوات بزر
            </li>
          </motion.ol>
        </div>
      </header>

      <main className="solver">
        <section aria-labelledby={`${uid}-pick`}>
          <h2 className="sv-h" id={`${uid}-pick`}>
            <b>1</b> اختر نوع السؤال
          </h2>
          <div className="sv-kinds" role="group" aria-labelledby={`${uid}-pick`}>
            {KINDS.map((k) => (
              <button
                key={k.key}
                type="button"
                className="sv-kind"
                aria-pressed={kind === k.key}
                onClick={() => pick(k.key === 'cramer' ? (kind === 'cramer' ? tool : 'cr2') : k.key)}
              >
                <span className="ic">{k.icon}</span>
                <span className="t">{k.title}</span>
                <span className="s">{k.sub}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="sv-work" id={`${uid}-work`}>
          <section className="sv-card" aria-labelledby={`${uid}-in`}>
            <h2 className="sv-h" id={`${uid}-in`}>
              <b>2</b> اكتب الأرقام
            </h2>
            {kind === 'cramer' && (
              <div className="seg sv-count" role="group" aria-label="عدد المعادلات">
                <button type="button" aria-pressed={tool === 'cr2'} onClick={() => pick('cr2')}>
                  معادلتان (x, y)
                </button>
                <button type="button" aria-pressed={tool === 'cr3'} onClick={() => pick('cr3')}>
                  3 معادلات (x, y, z)
                </button>
              </div>
            )}
            <p className="hint-text">{HELP[tool]}</p>

            {(tool === 'det2' || tool === 'det3') && (
              <div className="matrix-input" data-enter-group style={{ gridTemplateColumns: `repeat(${grid.length}, auto)` }}>
                {grid.map((row, r) =>
                  row.map((v, c) => <Cell key={`${r}-${c}`} last={r === grid.length - 1 && c === row.length - 1} value={v} label={`الصف ${r + 1}، العمود ${c + 1}`} invalid={invalid(v)} onChange={(x) => setCell(r, c, x)} />),
                )}
              </div>
            )}

            {tool === 'tri' && (
              <div className="pt-input" data-enter-group>
                {grid.map((row, r) => (
                  <div className="pt-row" key={r}>
                    <span className="lbl">{['A', 'B', 'C'][r]}</span>
                    <span>(</span>
                    <Cell value={row[0]} label={`x للرأس ${['A', 'B', 'C'][r]}`} invalid={invalid(row[0])} onChange={(x) => setCell(r, 0, x)} />
                    <span>,</span>
                    <Cell last={r === grid.length - 1} value={row[1]} label={`y للرأس ${['A', 'B', 'C'][r]}`} invalid={invalid(row[1])} onChange={(x) => setCell(r, 1, x)} />
                    <span>)</span>
                  </div>
                ))}
              </div>
            )}

            {(tool === 'cr2' || tool === 'cr3') && (
              <div className="sys-input" data-enter-group>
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
                      <Cell last={r === grid.length - 1} value={row[vars.length]} label={`ثابت المعادلة ${r + 1}`} invalid={invalid(row[vars.length])} onChange={(x) => setCell(r, vars.length, x)} />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="btn-row" style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-sm btn-soft" onClick={() => fill(tool, DEFAULTS[tool])}>
                <BookOpen size={16} aria-hidden="true" />
                {SOURCES[tool]} من الكتاب
              </button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => fill(tool, blankOf(tool))}>
                <Eraser size={16} aria-hidden="true" />
                مسح
              </button>
            </div>
          </section>

          <section className="sv-card sv-answer" aria-labelledby={`${uid}-ans`}>
            <h2 className="sv-h" id={`${uid}-ans`}>
              <b>3</b> الجواب
            </h2>
            <div aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {state.status === 'ok' ? (
                  <motion.div
                    key={state.key}
                    className="stack"
                    initial={{ opacity: 0, transform: 'translateY(8px)' }}
                    animate={{ opacity: 1, transform: 'translateY(0px)' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                  >
                    <div className="sv-result">{state.data.result}</div>
                    {state.data.warn && (
                      <div className="note warn">
                        <AlertTriangle size={18} aria-hidden="true" />
                        <p>{state.data.warn}</p>
                      </div>
                    )}
                    {!showSteps ? (
                      <button type="button" className="btn btn-primary" onClick={() => setShowSteps(true)}>
                        <Footprints size={18} aria-hidden="true" />
                        الخطوات
                      </button>
                    ) : (
                      <div className="sv-steps">
                        <StepByStep steps={state.data.steps} checks={state.data.checks} initial={1} />
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.p key={state.status} className={`sv-wait${state.status === 'bad' ? ' bad' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role={state.status === 'bad' ? 'alert' : undefined}>
                    {state.status === 'bad' ? (
                      <>
                        رقم غير صحيح في إحدى الخانات. اكتب أرقامًا مثل <bdi dir="ltr">-7</bdi> أو <bdi dir="ltr">3/4</bdi> أو <bdi dir="ltr">2.5</bdi>.
                      </>
                    ) : (
                      'اكتب كل الأرقام، ويظهر الجواب هنا مباشرة.'
                    )}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>

        <section className="ask" aria-labelledby={`${uid}-ask`}>
          <label className="ask-label" id={`${uid}-ask`} htmlFor={`${uid}-q`}>
            <Sparkles size={18} aria-hidden="true" />
            أو اكتب سؤالك كاملًا
          </label>
          <textarea
            id={`${uid}-q`}
            className="ask-box"
            dir="auto"
            rows={2}
            value={question}
            placeholder="اكتب السؤال أو الصقه هنا"
            onChange={(e) => {
              setQuestion(e.target.value);
              setNote(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) read(question);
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
            <button type="button" className="btn btn-primary" onClick={() => read(question)}>
              حلّ السؤال
            </button>
            {note && (
              <p className={`ask-note${note.ok ? ' ok' : ''}`} role={note.ok ? 'status' : 'alert'}>
                {note.text}
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
