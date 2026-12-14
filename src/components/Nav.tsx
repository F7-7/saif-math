import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Compass, Footprints, X } from 'lucide-react';
import { CALC_URL } from '../tutor/local';
import { useEffect, useRef, useState } from 'react';

export const SECTIONS = [
  { id: 'welcome', label: 'البداية' },
  { id: 'det2', label: 'محدِّدة الدرجة الثانية' },
  { id: 'det3', label: 'محدِّدة الدرجة الثالثة' },
  { id: 'area', label: 'مساحة المثلث' },
  { id: 'cramer', label: 'قاعدة كرامر' },
  { id: 'practice', label: 'التحديات' },
  { id: 'solve', label: 'حلّ سؤالك' },
  { id: 'summary', label: 'الملخص' },
] as const;

const DARK = new Set(['welcome', 'solve']);

/** Tracks which section is under the reading line (40% from the top). */
function useActiveSection() {
  const [active, setActive] = useState<string>('welcome');
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-40% 0px -59% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function Ring({ progress }: { progress: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
      <circle cx="19" cy="19" r={r} fill="none" stroke="rgb(148 163 184 / 0.3)" strokeWidth="3" />
      <circle
        cx="19"
        cy="19"
        r={r}
        fill="none"
        stroke="#22d3ee"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - progress)}
        transform="rotate(-90 19 19)"
      />
      <text x="19" y="23" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
        {Math.round(progress * 100)}
      </text>
    </svg>
  );
}

/** Always on screen: the way to the solver page. */
export function SolveFab() {
  return (
    <a className="solve-fab" href={CALC_URL}>
      <Footprints size={18} aria-hidden="true" />
      حلّ سؤالك
    </a>
  );
}

export function Nav() {
  const active = useActiveSection();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  // full transform string keeps the bar on the compositor
  const barTransform = useTransform(scrollYProgress, (v) => `scaleX(${v})`);
  const [pct, setPct] = useState(0);
  const [open, setOpen] = useState(false);
  const dockBtn = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => scrollYProgress.on('change', (v) => setPct(Math.round(v * 100) / 100)), [scrollYProgress]);

  const activeIdx = Math.max(
    0,
    SECTIONS.findIndex((s) => s.id === active),
  );

  // Sheet: Escape closes, focus moves in and returns to the button.
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    sheetRef.current?.querySelector<HTMLElement>('a[aria-current="true"], a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab' && sheetRef.current) {
        const f = sheetRef.current.querySelectorAll<HTMLElement>('a, button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      (prev ?? dockBtn.current)?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <motion.div className="progress-bar" style={{ transform: barTransform }} aria-hidden="true" />

      <nav className={`rail${DARK.has(active) ? ' on-dark' : ''}`} aria-label="أقسام الدرس">
        <ol>
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={s.id === active ? 'true' : undefined} className={i < activeIdx ? 'done' : undefined}>
                <span className="dot" aria-hidden="true" />
                <span className="rail-label">{s.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="dock">
        <button
          ref={dockBtn}
          type="button"
          className="dock-btn"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`فهرس الدرس — القسم الحالي: ${SECTIONS[activeIdx].label}، تقدّم القراءة ${Math.round(pct * 100)}٪`}
          onClick={() => setOpen(true)}
        >
          <Ring progress={pct} />
          <span className="dock-title">{SECTIONS[activeIdx].label}</span>
          <Compass size={18} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="bd"
              className="sheet-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              key="sheet"
              ref={sheetRef}
              className="sheet"
              role="dialog"
              aria-modal="true"
              aria-label="فهرس الدرس"
              initial={reduce ? { opacity: 0 } : { transform: 'translateY(100%)' }}
              animate={reduce ? { opacity: 1 } : { transform: 'translateY(0%)' }}
              exit={reduce ? { opacity: 0 } : { transform: 'translateY(100%)' }}
              transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="sheet-handle" aria-hidden="true" />
              <div className="sheet-head">
                <strong>فهرس الدرس</strong>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)} aria-label="إغلاق الفهرس">
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="أقسام الدرس (الجوال)">
                <ol>
                  {SECTIONS.map((s, i) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} aria-current={s.id === active ? 'true' : undefined} onClick={() => setOpen(false)}>
                        <span className="n">{String(i).padStart(2, '0')}</span>
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

