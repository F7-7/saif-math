import { motion, useInView, useReducedMotion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { det2 } from '../../math/engine';
import { Rational, type Matrix } from '../../math/rational';
import { Tex } from '../Tex';
import { EASE_OUT } from '../ui';

const POS = [
  [110, 62],
  [250, 62],
  [110, 148],
  [250, 148],
] as const;

const PHASES = 4; // 0 matrix, 1 main diagonal, 2 other diagonal, 3 subtract

const CAPTIONS = [
  'هذه محدِّدة من الدرجة الثانية: عمودان وصفّان بين خطين عموديين.',
  'نضرب عنصري القطر الرئيس (من أعلى اليسار إلى أسفل اليمين).',
  'نضرب عنصري القطر الآخر (من أسفل اليسار إلى أعلى اليمين).',
  'نطرح ناتج القطر الآخر من ناتج القطر الرئيس.',
];

export function Det2Viz({ initial }: { initial: string[][] }) {
  const [raw, setRaw] = useState<string[]>(initial.flat());
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();

  const parsed = raw.map((v) => Rational.parse(v));
  const valid = parsed.every(Boolean);
  const m: Matrix | null = valid
    ? [
        [parsed[0]!, parsed[1]!],
        [parsed[2]!, parsed[3]!],
      ]
    : null;
  const nums = m ? { main: m[0][0].mul(m[1][1]), other: m[1][0].mul(m[0][1]), d: det2(m) } : null;

  useEffect(() => {
    if (inView) setPlaying(true);
  }, [inView]);

  useEffect(() => {
    if (!playing) return;
    if (phase >= PHASES - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setPhase((p) => p + 1), reduce ? 900 : 1400);
    return () => clearTimeout(t);
  }, [playing, phase, reduce]);

  const replay = () => {
    setPhase(0);
    setPlaying(true);
  };

  const cell = (i: number) => {
    const isMain = i === 0 || i === 3;
    const lit = (phase >= 1 && isMain) || (phase >= 2 && !isMain);
    const color = isMain ? 'var(--plus)' : 'var(--minus)';
    const bg = isMain ? 'var(--plus-bg)' : 'var(--minus-bg)';
    return (
      <g key={i}>
        <motion.rect
          x={POS[i][0] - 34}
          y={POS[i][1] - 30}
          width={68}
          height={56}
          rx={14}
          initial={false}
          animate={{ opacity: lit ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          fill={bg}
        />
        <text
          x={POS[i][0]}
          y={POS[i][1] + 10}
          textAnchor="middle"
          fontSize="30"
          fontWeight="700"
          fill={lit ? color : 'var(--navy-900)'}
          style={{ transition: 'fill 300ms ease' }}
        >
          {raw[i] || '؟'}
        </text>
      </g>
    );
  };

  return (
    <div className="viz" ref={ref}>
      <svg viewBox="0 0 360 210" role="img" aria-label="رسم متحرك لحساب محدِّدة الدرجة الثانية بالقطرين">
        {/* determinant bars */}
        <line x1="52" y1="22" x2="52" y2="188" stroke="var(--navy-900)" strokeWidth="4" strokeLinecap="round" />
        <line x1="308" y1="22" x2="308" y2="188" stroke="var(--navy-900)" strokeWidth="4" strokeLinecap="round" />
        {[0, 1, 2, 3].map(cell)}
        <motion.line
          x1={POS[0][0] + 26}
          y1={POS[0][1] + 14}
          x2={POS[3][0] - 26}
          y2={POS[3][1] - 22}
          stroke="var(--plus)"
          strokeWidth="5"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: phase >= 1 ? 1 : 0, opacity: phase >= 1 ? 1 : 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        />
        <motion.line
          x1={POS[2][0] + 26}
          y1={POS[2][1] - 22}
          x2={POS[1][0] - 26}
          y2={POS[1][1] + 14}
          stroke="var(--minus)"
          strokeWidth="5"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: phase >= 2 ? 1 : 0, opacity: phase >= 2 ? 1 : 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        />
      </svg>

      <div className="legend" aria-hidden="true">
        <span>
          <i style={{ background: 'var(--plus)' }} />
          القطر الرئيس (+)
        </span>
        <span>
          <i style={{ background: 'var(--minus)' }} />
          القطر الآخر (−)
        </span>
      </div>

      <div className="viz-caption" aria-live="polite">
        <p>{CAPTIONS[phase]}</p>
        {nums && (
          <motion.div key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            {phase === 1 && <Tex>{`\\color{#0891b2}{${parsed[0]!.toTex()} \\times ${parsed[3]!.toTexParen()} = ${nums.main.toTex()}}`}</Tex>}
            {phase === 2 && <Tex>{`\\color{#7c3aed}{${parsed[2]!.toTex()} \\times ${parsed[1]!.toTexParen()} = ${nums.other.toTex()}}`}</Tex>}
            {phase === 3 && (
              <Tex>{`D = \\color{#0891b2}{${nums.main.toTex()}} - \\color{#7c3aed}{${nums.other.toTexParen()}} = \\mathbf{${nums.d.toTex()}}`}</Tex>
            )}
          </motion.div>
        )}
        {!valid && <p className="input-error">أدخل أعدادًا صحيحة في الخانات الأربع.</p>}
      </div>

      <div className="viz-controls">
        <div className="btn-row">
          <button type="button" className="btn btn-sm btn-primary" onClick={playing ? () => setPlaying(false) : replay}>
            {playing ? <Pause size={16} aria-hidden="true" /> : phase === PHASES - 1 ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {playing ? 'إيقاف' : phase === PHASES - 1 ? 'أعد التشغيل' : 'تشغيل'}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-soft"
            disabled={phase >= PHASES - 1}
            onClick={() => {
              setPlaying(false);
              setPhase((p) => Math.min(PHASES - 1, p + 1));
            }}
          >
            خطوة
          </button>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="sr-only">غيّر عناصر المصفوفة</legend>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, auto)', gap: '0.35rem', direction: 'ltr' }}>
            {raw.map((v, i) => (
              <input
                key={i}
                className="mini-input"
                aria-label={['a', 'b', 'c', 'd'][i]}
                value={v}
                aria-invalid={!Rational.parse(v)}
                onChange={(e) => {
                  const next = [...raw];
                  next[i] = e.target.value;
                  setRaw(next);
                  setPhase(3);
                  setPlaying(false);
                }}
              />
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
