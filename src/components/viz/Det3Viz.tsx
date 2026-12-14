import { motion, useInView, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { det3Diagonal } from '../../math/engine';
import { toMatrix, type Matrix } from '../../math/rational';
import { Tex } from '../Tex';
import { EASE_OUT } from '../ui';

const CX = [80, 170, 260, 350, 440];
const CY = [62, 132, 202];
const LAST = 10;

const CAPTIONS: Record<number, string> = {
  0: 'محدِّدة من الدرجة الثالثة (3×3).',
  1: 'الخطوة 1: نعيد كتابة العمودين الأول والثاني عن يمين المحدِّدة.',
  2: 'الخطوة 2: نضرب عناصر القطر الرئيس…',
  3: '…ثم عناصر الموازي الأول له…',
  4: '…ثم عناصر الموازي الثاني.',
  5: 'نجمع نواتج الأقطار النازلة الثلاثة.',
  6: 'الخطوة 3: نضرب عناصر القطر الآخر (نبدأ من الصف الأخير صعودًا)…',
  7: '…ثم الموازي الأول له…',
  8: '…ثم الموازي الثاني.',
  9: 'نجمع نواتج الأقطار الصاعدة الثلاثة.',
  10: 'الخطوة 4: نطرح ناتج الخطوة 3 من ناتج الخطوة 2.',
};

function segment(r0: number, c0: number, r1: number, c1: number) {
  const x0 = CX[c0];
  const y0 = CY[r0];
  const x1 = CX[c1];
  const y1 = CY[r1];
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const e = 24;
  return { x1: x0 - ux * e, y1: y0 - uy * e, x2: x1 + ux * e, y2: y1 + uy * e };
}

const rnd = () => String(Math.floor(Math.random() * 19) - 9);

export function Det3Viz({ initial, label }: { initial: string[][]; label: string }) {
  const [src, setSrc] = useState<{ m: string[][]; label: string }>({ m: initial, label });
  const M: Matrix = toMatrix(src.m);
  const res = det3Diagonal(M);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (inView) setPlaying(true);
  }, [inView]);

  useEffect(() => {
    if (!playing) return;
    if (phase >= LAST) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setPhase((p) => p + 1), reduce ? 800 : 1150);
    return () => clearTimeout(t);
  }, [playing, phase, reduce]);

  const activeDown = phase >= 2 && phase <= 4 ? phase - 2 : -1;
  const activeUp = phase >= 6 && phase <= 8 ? phase - 6 : -1;

  const cellRole = (r: number, c: number): 'plus' | 'minus' | null => {
    if (activeDown >= 0 && res.down[activeDown].cells.some(([rr, cc]) => rr === r && cc === c)) return 'plus';
    if (activeUp >= 0 && res.up[activeUp].cells.some(([rr, cc]) => rr === r && cc === c)) return 'minus';
    return null;
  };

  const go = (p: number) => {
    setPlaying(false);
    setPhase(Math.max(0, Math.min(LAST, p)));
  };

  const prodTex = (factors: { toTex(): string; toTexParen(): string }[]) =>
    factors.map((f, i) => (i === 0 ? f.toTex() : `(${f.toTex()})`)).join('');

  return (
    <div className="viz" ref={ref}>
      <div className="example-head" style={{ marginBottom: '0.25rem' }}>
        <span className="tag book">{src.label}</span>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => {
            setSrc({ m: [0, 1, 2].map(() => [rnd(), rnd(), rnd()]), label: 'مصفوفة عشوائية (إثرائي)' });
            setPhase(0);
            setPlaying(true);
          }}
        >
          <Shuffle size={16} aria-hidden="true" />
          مصفوفة عشوائية
        </button>
      </div>

      <svg viewBox="0 0 520 264" role="img" aria-label="رسم متحرك لقاعدة الأقطار لحساب محدِّدة الدرجة الثالثة">
        <line x1="36" y1="24" x2="36" y2="240" stroke="var(--navy-900)" strokeWidth="4" strokeLinecap="round" />
        <line x1="305" y1="24" x2="305" y2="240" stroke="var(--navy-900)" strokeWidth="4" strokeLinecap="round" />

        {/* highlight boxes */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3, 4].map((c) => {
            const role = cellRole(r, c);
            return (
              <motion.rect
                key={`bg-${r}-${c}`}
                x={CX[c] - 30}
                y={CY[r] - 26}
                width={60}
                height={52}
                rx={12}
                fill={role === 'minus' ? 'var(--minus-bg)' : 'var(--plus-bg)'}
                initial={false}
                animate={{ opacity: role ? 1 : 0 }}
                transition={{ duration: 0.25 }}
              />
            );
          }),
        )}

        {/* diagonals */}
        {res.down.map((p, k) => {
          const s = segment(p.cells[0][0], p.cells[0][1], p.cells[2][0], p.cells[2][1]);
          const on = phase >= 2 + k;
          return (
            <motion.line
              key={`d${k}`}
              {...s}
              stroke="var(--plus)"
              strokeWidth={activeDown === k ? 5 : 3}
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: on ? 1 : 0, opacity: on ? (activeDown === k ? 1 : 0.35) : 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            />
          );
        })}
        {res.up.map((p, k) => {
          const s = segment(p.cells[0][0], p.cells[0][1], p.cells[2][0], p.cells[2][1]);
          const on = phase >= 6 + k;
          return (
            <motion.line
              key={`u${k}`}
              {...s}
              stroke="var(--minus)"
              strokeWidth={activeUp === k ? 5 : 3}
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: on ? 1 : 0, opacity: on ? (activeUp === k ? 1 : 0.35) : 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            />
          );
        })}

        {/* numbers: original 3 columns */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const role = cellRole(r, c);
            return (
              <text
                key={`n-${r}-${c}`}
                x={CX[c]}
                y={CY[r] + 10}
                textAnchor="middle"
                fontSize="27"
                fontWeight="700"
                fill={role === 'plus' ? 'var(--plus)' : role === 'minus' ? 'var(--minus)' : 'var(--navy-900)'}
                style={{ transition: 'fill 250ms ease' }}
              >
                {M[r][c].toString()}
              </text>
            );
          }),
        )}
        {/* re-written columns slide in from their original place */}
        {[0, 1, 2].map((r) =>
          [3, 4].map((c) => {
            const role = cellRole(r, c);
            const fromX = CX[c - 3] - CX[c];
            return (
              <motion.text
                key={`x-${r}-${c}-${src.m.join()}`}
                x={CX[c]}
                y={CY[r] + 10}
                textAnchor="middle"
                fontSize="27"
                fontWeight="600"
                fill={role === 'plus' ? 'var(--plus)' : role === 'minus' ? 'var(--minus)' : '#64748b'}
                initial={false}
                animate={{
                  opacity: phase >= 1 ? 1 : 0,
                  transform: phase >= 1 ? 'translateX(0px)' : `translateX(${fromX}px)`,
                }}
                transition={{ duration: 0.7, ease: EASE_OUT, delay: (c - 3) * 0.08 + r * 0.04 }}
              >
                {M[r][c - 3].toString()}
              </motion.text>
            );
          }),
        )}
      </svg>

      <div className="legend" aria-hidden="true">
        <span>
          <i style={{ background: 'var(--plus)' }} />
          أقطار نازلة: تُجمع
        </span>
        <span>
          <i style={{ background: 'var(--minus)' }} />
          أقطار صاعدة: تُطرح
        </span>
      </div>

      <div className="viz-caption" aria-live="polite">
        <p>{CAPTIONS[phase]}</p>
        <motion.div key={`${phase}-${src.m.join()}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {activeDown >= 0 && (
            <Tex>{`\\color{#0891b2}{${prodTex(res.down[activeDown].factors)} = ${res.down[activeDown].value.toTex()}}`}</Tex>
          )}
          {phase === 5 && (
            <Tex>{`\\color{#0891b2}{${res.down.map((p) => p.value.toTexParen()).join(' + ')} = ${res.sumDown.toTex()}}`}</Tex>
          )}
          {activeUp >= 0 && (
            <Tex>{`\\color{#7c3aed}{${prodTex(res.up[activeUp].factors)} = ${res.up[activeUp].value.toTex()}}`}</Tex>
          )}
          {phase === 9 && (
            <Tex>{`\\color{#7c3aed}{${res.up.map((p) => p.value.toTexParen()).join(' + ')} = ${res.sumUp.toTex()}}`}</Tex>
          )}
          {phase === 10 && (
            <Tex>{`\\color{#0891b2}{${res.sumDown.toTex()}} - \\color{#7c3aed}{${res.sumUp.toTexParen()}} = \\mathbf{${res.value.toTex()}}`}</Tex>
          )}
        </motion.div>
      </div>

      <div className="viz-controls">
        <div className="btn-row">
          <button type="button" className="btn btn-sm btn-primary" onClick={() => (playing ? setPlaying(false) : phase >= LAST ? (setPhase(0), setPlaying(true)) : setPlaying(true))}>
            {playing ? <Pause size={16} aria-hidden="true" /> : phase >= LAST ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {playing ? 'إيقاف' : phase >= LAST ? 'أعد التشغيل' : 'تشغيل'}
          </button>
          <button type="button" className="btn btn-sm btn-soft" aria-label="الخطوة السابقة" onClick={() => go(phase - 1)} disabled={phase === 0}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-sm btn-soft" aria-label="الخطوة التالية" onClick={() => go(phase + 1)} disabled={phase >= LAST}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        </div>
        <span className="stepper-count">
          <bdi>
            {phase} / {LAST}
          </bdi>
        </span>
      </div>
    </div>
  );
}
