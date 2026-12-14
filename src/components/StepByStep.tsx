import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ListChecks, RotateCcw } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { Step } from '../math/engine';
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
export function StepByStep({ steps, checks = [], result, startAll = false, initial = 1 }: Props) {
  const all = [...steps, ...checks];
  const [shown, setShown] = useState(startAll ? all.length : Math.min(initial, all.length));
  const done = shown >= all.length;

  return (
    <div>
      <ol className="steps" aria-live="polite">
        <AnimatePresence initial={false}>
          {all.slice(0, shown).map((s, i) => {
            const isCheck = i >= steps.length;
            return (
              <motion.li
                key={`${i}-${s.title}`}
                className={`step${isCheck ? ' check' : ''}`}
                initial={{ opacity: 0, transform: 'translateY(10px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                transition={{ duration: 0.32, ease: EASE_OUT }}
              >
                <span className="step-n" aria-hidden="true">
                  {isCheck ? '✓' : i + 1}
                </span>
                <div style={{ minWidth: 0 }}>
                  <h4>{s.title}</h4>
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
            <button type="button" className="btn btn-primary" onClick={() => setShown((n) => n + 1)}>
              {shown === 0 ? 'ابدأ الحل' : 'الخطوة التالية'}
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
          )}
          {!done && (
            <button type="button" className="btn btn-soft" onClick={() => setShown(all.length)}>
              <ListChecks size={18} aria-hidden="true" />
              أظهر الحل كاملًا
            </button>
          )}
          {shown > initial && (
            <button type="button" className="btn btn-ghost" onClick={() => setShown(Math.min(initial, all.length))}>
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
