import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ListChecks, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { COLOR, type Step } from '../math/engine';
import { InlineText } from './RichText';
import { Tex } from './Tex';
import { EASE_OUT } from './ui';

interface Props {
  steps: Step[];
  checks?: Step[];
  /** Shown once every step is visible. */
  result?: ReactNode;
  /** Start with the full solution open (used by the lab after "solve"). */
  startAll?: boolean;
  /** How many steps are visible before the student presses anything. */
  initial?: number;
}

/**
 * Reveals a worked solution one step at a time.
 * Each step says what we do and why, never just the arithmetic.
 */
const LEGEND = [
  { key: 'plus', color: COLOR.plus, label: 'القطر الرئيس وموازياته (+)' },
  { key: 'minus', color: COLOR.minus, label: 'القطر الآخر وموازياته (−)' },
  { key: 'pick', color: COLOR.pick, label: 'العنصر أو العمود الذي نعمل عليه' },
] as const;

export function StepByStep({ steps, checks = [], result, startAll = false, initial = 1 }: Props) {
  const all = [...steps, ...checks];
  const [shown, setShown] = useState(startAll ? all.length : Math.min(initial, all.length));
  const done = shown >= all.length;
  const list = useRef<HTMLOListElement>(null);
  const moved = useRef(false);

  // Which colours this solution actually uses, so the legend explains only those.
  const text = all.map((s) => `${s.tex} ${s.why ?? ''}`).join(' ');
  const legend = LEGEND.filter((l) => text.includes(l.color) || text.includes(`[[${l.key}:`));

  // After the student presses a button, bring the newest step into view (phones especially).
  useEffect(() => {
    if (!moved.current) return;
    const last = list.current?.querySelector<HTMLElement>('li.step.current');
    last?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [shown]);
  const go = (n: number) => {
    moved.current = true;
    setShown(Math.max(0, Math.min(all.length, n)));
  };

  return (
    <div>
      {legend.length > 0 && (
        <ul className="color-legend" aria-label="معنى الألوان في الحل">
          {legend.map((l) => (
            <li key={l.key}>
              <i style={{ background: l.color }} aria-hidden="true" />
              {l.label}
            </li>
          ))}
        </ul>
      )}
      <ol className="steps" aria-live="polite" ref={list}>
        <AnimatePresence initial={false}>
          {all.slice(0, shown).map((s, i) => {
            const isCheck = i >= steps.length;
            return (
              <motion.li
                key={`${i}-${s.title}`}
                className={`step${isCheck ? ' check' : ''}${i === shown - 1 && shown > 1 ? ' current' : ''}`}
                initial={{ opacity: 0, transform: 'translateY(10px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                transition={{ duration: 0.32, ease: EASE_OUT }}
              >
                <span className="step-n" aria-hidden="true">
                  {isCheck ? '✓' : i + 1}
                </span>
                <div style={{ minWidth: 0 }}>
                  <h4>
                    <InlineText text={s.title} />
                  </h4>
                  {s.why && (
                    <p className="why">
                      <InlineText text={s.why} />
                    </p>
                  )}
                  <Tex block>{s.tex}</Tex>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>

      <AnimatePresence>
        {done && result && (
          <motion.div
            style={{ marginTop: '1rem' }}
            initial={{ opacity: 0, transform: 'scale(0.96)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          >
            {result}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="stepper-bar">
        <div className="btn-row">
          {!done && (
            <button type="button" className="btn btn-primary" onClick={() => go(shown + 1)}>
              {shown === 0 ? 'ابدأ الحل' : 'الخطوة التالية'}
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
          )}
          {!done && (
            <button type="button" className="btn btn-soft" onClick={() => go(all.length)}>
              <ListChecks size={18} aria-hidden="true" />
              أظهر الحل كاملًا
            </button>
          )}
          {shown > initial && (
            <button type="button" className="btn btn-ghost" onClick={() => go(shown - 1)}>
              <ChevronRight size={16} aria-hidden="true" />
              رجوع خطوة
            </button>
          )}
          {shown > initial && (
            <button type="button" className="btn btn-ghost" onClick={() => go(Math.min(initial, all.length))}>
              <RotateCcw size={16} aria-hidden="true" />
              من البداية
            </button>
          )}
        </div>
        <span className="stepper-count" aria-label={`الخطوة ${Math.min(shown, all.length)} من ${all.length}`}>
          <span className="dots" aria-hidden="true">
            {all.map((_, i) => (
              <i key={i} className={i < shown ? 'on' : ''} />
            ))}
          </span>{' '}
          <bdi>
            {Math.min(shown, all.length)} / {all.length}
          </bdi>
        </span>
      </div>
    </div>
  );
}
