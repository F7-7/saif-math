import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { Fragment, useEffect, useRef } from 'react';
import { LESSON } from '../content/book';

/** Strong ease-out for entrances (craft: cubic-bezier(0.22, 1, 0.36, 1)). */
const ENTER = [0.22, 1, 0.36, 1] as const;

const NAME_WORDS = LESSON.student.split(' ');

/**
 * Full-screen opening. The backdrop is the lesson's own idea: a 2×2 determinant whose two
 * diagonals draw once — the main one, then the other — the same rule the lesson opens with.
 */
function GhostDeterminant({ reduce }: { reduce: boolean }) {
  const draw = (delay: number) =>
    reduce
      ? { initial: { pathLength: 1, opacity: 1 }, animate: { pathLength: 1, opacity: 1 } }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { pathLength: { duration: 1.4, ease: [0.77, 0, 0.175, 1] as const, delay }, opacity: { duration: 0.2, delay } },
        };
  return (
    <svg className="welcome-ghost" viewBox="0 0 600 480" aria-hidden="true">
      <line x1="70" y1="40" x2="70" y2="440" className="bar" />
      <line x1="530" y1="40" x2="530" y2="440" className="bar" />
      <text x="190" y="190" className="num">5</text>
      <text x="410" y="190" className="num">−4</text>
      <text x="190" y="370" className="num">8</text>
      <text x="410" y="370" className="num">9</text>
      <motion.line x1="130" y1="90" x2="470" y2="420" className="diag main" {...draw(0.6)} />
      <motion.line x1="130" y1="420" x2="470" y2="90" className="diag other" {...draw(1.5)} />
    </svg>
  );
}

export function Welcome({ onStart }: { onStart: () => void }) {
  const reduce = !!useReducedMotion();
  const cta = useRef<HTMLButtonElement>(null);

  // Lock the page behind the opening; give keyboard users the button once it has appeared.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    const t = window.setTimeout(() => cta.current?.focus({ preventScroll: true }), reduce ? 0 : 1300);
    return () => {
      root.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [reduce]);

  const rise = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3, delay: delay * 0.3 } }
      : {
          initial: { opacity: 0, transform: 'translateY(22px)' },
          animate: { opacity: 1, transform: 'translateY(0px)' },
          transition: { duration: 0.8, ease: ENTER, delay },
        };

  const word = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3, delay: 0.1 } }
      : {
          initial: { opacity: 0, filter: 'blur(10px)', transform: 'translateY(18px)' },
          animate: { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0px)' },
          transition: { duration: 0.8, ease: ENTER, delay: 0.45 + i * 0.09 },
        };

  return (
    <motion.section
      className="welcome"
      aria-labelledby="welcome-title"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.2 : 0.55, ease: ENTER }}
    >
      <GhostDeterminant reduce={reduce} />
      <div className="welcome-grain" aria-hidden="true" />

      <motion.div
        className="welcome-inner"
        exit={reduce ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-18px)' }}
        transition={{ duration: 0.35, ease: ENTER }}
      >
        <motion.p className="welcome-eyebrow" {...rise(0.15)}>
          <span className="rule" aria-hidden="true" />
          مرحبًا بكم
        </motion.p>

        <h1 id="welcome-title" className="welcome-title">
          <motion.span className="lead" {...rise(0.3)}>
            معكم زميلكم
          </motion.span>
          <span className="name">
            {NAME_WORDS.map((w, i) => (
              <Fragment key={w + i}>
                {/* real spaces keep the name readable for screen readers and copy-paste; the flex gap does the visual spacing */}
                {i > 0 && ' '}
                <motion.span className="w" {...word(i)}>
                  {w}
                </motion.span>
              </Fragment>
            ))}
          </span>
        </h1>

        <motion.div className="welcome-lesson" {...rise(1.05)}>
          <span className="k">درس اليوم</span>
          <span className="t">{LESSON.titleAr}</span>
          <span className="en" lang="en" dir="ltr">
            {LESSON.titleEn}
          </span>
        </motion.div>

        <motion.div {...rise(1.25)}>
          <button ref={cta} type="button" className="welcome-cta" onClick={onStart}>
            <span>ابدأ</span>
            <span className="arrow" aria-hidden="true">
              <ArrowLeft size={20} strokeWidth={2.25} />
            </span>
          </button>
        </motion.div>
      </motion.div>

      <motion.p className="welcome-meta" {...rise(1.45)}>
        <span>{LESSON.subject}</span>
        <span className="dot" aria-hidden="true" />
        <span>{LESSON.grade}</span>
        <span className="dot" aria-hidden="true" />
        <span>
          الدرس <bdi dir="ltr">{LESSON.number}</bdi>
        </span>
        <span className="dot" aria-hidden="true" />
        <span>
          الكتاب ص <bdi dir="ltr">{LESSON.pages}</bdi>
        </span>
      </motion.p>
    </motion.section>
  );
}
