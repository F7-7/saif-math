import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Eye, Lightbulb, RotateCcw, XCircle } from 'lucide-react';
import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import type { Step } from '../math/engine';
import { Rational } from '../math/rational';
import { InlineText } from './RichText';
import { StepByStep } from './StepByStep';
import { Tex } from './Tex';
import { EASE_OUT } from './ui';
import { Det2Viz } from './viz/Det2Viz';
import { Det3Viz } from './viz/Det3Viz';

export type Level = 'easy' | 'mid' | 'hard';
const LEVEL_LABEL: Record<Level, string> = { easy: 'مستوى أساسي', mid: 'مستوى متوسط', hard: 'تحدٍّ' };

interface Base {
  id: string;
  level?: Level;
  /** "الكتاب ص 88 — تمرين 1" or similar. Omit and set extra for enrichment items. */
  source?: string;
  extra?: boolean;
  prompt: ReactNode;
  tex?: string;
  hints: string[];
}

export interface NumericChallenge extends Base {
  kind: 'numeric';
  fields: { label: string; answer: Rational }[];
  unit?: string;
  /** Built lazily so the worked solution is never computed before it is needed. */
  solution: () => { steps: Step[]; checks?: Step[] };
  explain?: string;
  /** For a determinant question: the solution is shown as the step-by-step drawing. */
  matrix?: string[][];
}

export interface McqChallenge extends Base {
  kind: 'mcq';
  options: { text: string; tex?: string }[];
  correct: number;
  explain: string;
}

export type ChallengeData = NumericChallenge | McqChallenge;

/** Exact match; a non-terminating answer (e.g. 23/22) also accepts a decimal within 0.001. */
function matches(input: Rational, answer: Rational) {
  if (input.equals(answer)) return true;
  if (answer.toExactDecimal() === null) {
    return Math.abs(input.toNumber() - answer.toNumber()) < 1e-3;
  }
  return false;
}

function Burst() {
  const reduce = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const dist = 60 + (i % 3) * 22;
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist * 0.7,
          c: ['#2563eb', '#06b6d4', '#8b5cf6', '#22c55e'][i % 4],
          r: (i * 47) % 180,
        };
      }),
    [],
  );
  if (reduce) return null;
  return (
    <span className="burst" aria-hidden="true">
      {pieces.map((p, i) => (
        <motion.i
          key={i}
          style={{ background: p.c, left: '50%', top: '40%' }}
          initial={{ opacity: 1, transform: 'translate(0px, 0px) rotate(0deg) scale(1)' }}
          animate={{ opacity: 0, transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(0.6)` }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        />
      ))}
    </span>
  );
}

/** Keeps "(11, 9)" reading left-to-right inside Arabic text (the bidi algorithm would otherwise reorder it). */
function isolateCoords(node: ReactNode): ReactNode {
  if (typeof node !== 'string') return node;
  return node.split(/(\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\))/g).map((part, i) =>
    i % 2 ? (
      <bdi key={i} dir="ltr">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export function Challenge({
  data,
  onResult,
  compact,
}: {
  data: ChallengeData;
  onResult?: (id: string, correct: boolean) => void;
  compact?: boolean;
}) {
  const uid = useId();
  const [values, setValues] = useState<string[]>(data.kind === 'numeric' ? data.fields.map(() => '') : []);
  const [picked, setPicked] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'ok' | 'no' | 'invalid'>('idle');
  const [tries, setTries] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  const solved = status === 'ok';

  const solution = useMemo(
    () => (showSolution && data.kind === 'numeric' ? data.solution() : null),
    [showSolution, data],
  );

  const finish = (ok: boolean) => {
    setStatus(ok ? 'ok' : 'no');
    setTries((t) => t + 1);
    if (ok) setCelebrate((c) => c + 1);
    onResult?.(data.id, ok);
  };

  const submitNumeric = (e: FormEvent) => {
    e.preventDefault();
    if (data.kind !== 'numeric') return;
    const parsed = values.map((v) => Rational.parse(v));
    if (parsed.some((p) => p === null)) {
      setStatus('invalid');
      return;
    }
    finish(parsed.every((p, i) => matches(p!, data.fields[i].answer)));
  };

  const pick = (i: number) => {
    if (data.kind !== 'mcq' || solved) return;
    setPicked(i);
    finish(i === data.correct);
  };

  const reset = () => {
    setValues(data.kind === 'numeric' ? data.fields.map(() => '') : []);
    setPicked(null);
    setStatus('idle');
    setShowSolution(false);
  };

  return (
    <div className="panel challenge" data-compact={compact || undefined}>
      {celebrate > 0 && solved && <Burst key={celebrate} />}
      <div className="challenge-head">
        {data.level && <span className={`tag ${data.level}`}>{LEVEL_LABEL[data.level]}</span>}
        {data.source && <span className="tag book">{data.source}</span>}
        {data.extra && <span className="tag extra">إثرائي</span>}
      </div>
      <div className="challenge-q">{isolateCoords(data.prompt)}</div>
      {data.tex && <Tex block>{data.tex}</Tex>}

      {data.kind === 'mcq' ? (
        <div className="choice-list" role="group" aria-label="الخيارات">
          {data.options.map((o, i) => {
            const state =
              picked === null ? undefined : i === data.correct && (solved || showSolution) ? 'correct' : i === picked ? (solved ? 'correct' : 'wrong') : undefined;
            return (
              <button
                key={i}
                type="button"
                className="choice"
                data-state={state}
                disabled={solved}
                aria-pressed={picked === i}
                aria-label={o.text ? undefined : `${['أ', 'ب', 'ج', 'د'][i]}: ${o.tex}`}
                onClick={() => pick(i)}
              >
                <span className="letter" aria-hidden="true">
                  {['أ', 'ب', 'ج', 'د'][i]}
                </span>
                <span style={{ minWidth: 0 }}>
                  {o.text}
                  {o.tex && (
                    <>
                      {' '}
                      <Tex>{o.tex}</Tex>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <form className="answer-row" onSubmit={submitNumeric} noValidate>
          {data.fields.map((f, i) => (
            <div className="field" key={f.label}>
              <label htmlFor={`${uid}-${i}`}>{f.label}</label>
              <input
                id={`${uid}-${i}`}
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="؟"
                value={values[i]}
                disabled={solved}
                aria-invalid={status === 'invalid' && Rational.parse(values[i]) === null}
                onChange={(e) => {
                  const next = [...values];
                  next[i] = e.target.value;
                  setValues(next);
                  if (status === 'invalid' || status === 'no') setStatus('idle');
                }}
              />
            </div>
          ))}
          {data.unit && <span style={{ paddingBottom: '0.7rem', color: 'var(--ink-3)' }}>{data.unit}</span>}
          {!solved && (
            <button type="submit" className="btn btn-primary">
              تحقّق
            </button>
          )}
        </form>
      )}

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {status === 'ok' && (
            <motion.div
              key="ok"
              className="feedback ok"
              initial={{ opacity: 0, transform: 'translateY(6px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              <CheckCircle2 size={20} aria-hidden="true" />
              <div>
                <strong>إجابة صحيحة.</strong>{' '}
                {data.kind === 'mcq' ? data.explain : data.explain ?? ''}
              </div>
            </motion.div>
          )}
          {status === 'no' && (
            <motion.div
              key={`no-${tries}`}
              className="feedback no"
              initial={{ opacity: 0, transform: 'translateX(-6px)' }}
              animate={{ opacity: 1, transform: 'translateX(0px)' }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              <XCircle size={20} aria-hidden="true" />
              <div>
                <strong>ليست صحيحة بعد.</strong>{' '}
                {hintsShown < data.hints.length
                  ? 'جرّب التلميح ثم أعد المحاولة.'
                  : 'راجع التلميحات، أو اعرض الحل خطوة بخطوة.'}
              </div>
            </motion.div>
          )}
          {status === 'invalid' && (
            <motion.div key="inv" className="feedback hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <XCircle size={20} aria-hidden="true" />
              <div>اكتب عددًا صحيحًا مثل ‎-7‎ أو كسرًا مثل ‎3/4‎ أو عددًا عشريًا مثل ‎2.5‎.</div>
            </motion.div>
          )}
        </AnimatePresence>

        {data.hints.slice(0, hintsShown).map((h, i) => (
          <motion.div
            key={i}
            className="feedback hint"
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            <Lightbulb size={18} aria-hidden="true" />
            <div>
              <strong>تلميح {i + 1}:</strong> {typeof h === 'string' ? <InlineText text={h} /> : h}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="btn-row" style={{ marginTop: '0.9rem' }}>
        {!solved && hintsShown < data.hints.length && (
          <button type="button" className="btn btn-sm btn-soft" onClick={() => setHintsShown((n) => n + 1)}>
            <Lightbulb size={16} aria-hidden="true" />
            {hintsShown === 0 ? 'تلميح' : 'تلميح آخر'}
          </button>
        )}
        {data.kind === 'numeric' && !showSolution && (tries > 0 || hintsShown > 0 || solved) && (
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowSolution(true)}>
            <Eye size={16} aria-hidden="true" />
            {solved ? 'راجع الحل' : 'أظهر الحل'}
          </button>
        )}
        {data.kind === 'mcq' && !solved && tries > 1 && !showSolution && (
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowSolution(true)}>
            <Eye size={16} aria-hidden="true" />
            أظهر الإجابة
          </button>
        )}
        {(solved || showSolution) && (
          <button type="button" className="btn btn-sm btn-ghost" onClick={reset}>
            <RotateCcw size={16} aria-hidden="true" />
            أعد المحاولة
          </button>
        )}
      </div>

      {showSolution && data.kind === 'mcq' && !solved && (
        <div className="feedback info">
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            الإجابة الصحيحة: <strong>{['أ', 'ب', 'ج', 'د'][data.correct]}</strong>. {data.explain}
          </div>
        </div>
      )}
      {solution &&
        (data.kind === 'numeric' && data.matrix ? (
          <div className="stack" style={{ marginTop: '1rem' }}>
            {data.matrix.length === 2 ? <Det2Viz initial={data.matrix} fixed /> : <Det3Viz initial={data.matrix} label="" fixed />}
            <details className="more">
              <summary>الخطوات مكتوبة</summary>
              <StepByStep steps={solution.steps} checks={solution.checks} startAll />
            </details>
          </div>
        ) : (
          <div style={{ marginTop: '1rem' }}>
            <StepByStep steps={solution.steps} checks={solution.checks} startAll />
          </div>
        ))}
    </div>
  );
}
