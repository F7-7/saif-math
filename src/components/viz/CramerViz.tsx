import { motion } from 'motion/react';
import { useState } from 'react';
import { vmatrix } from '../../math/engine';
import type { BookSystem } from '../../content/book';
import { solveSystem, sysTex } from '../../content/factory';
import { Tex } from '../Tex';
import { EASE_OUT } from '../ui';

interface Props {
  systems: { label: string; sys: BookSystem }[];
}

export function CramerViz({ systems }: Props) {
  const [which, setWhich] = useState(0);
  const [mode, setMode] = useState<-1 | number>(-1); // -1 = |C|
  const { sys, label } = systems[which];
  const r = solveSystem(sys);
  const n = sys.vars.length;

  const colX = n === 2 ? [100, 190] : [80, 165, 250];
  const sepX = n === 2 ? 262 : 318;
  const constX = n === 2 ? 330 : 385;
  const rowY = n === 2 ? [86, 156] : [86, 156, 226];
  const height = n === 2 ? 206 : 276;
  const width = n === 2 ? 400 : 450;
  const rightBar = colX[n - 1] + 46;

  const varColor = (k: number) => (mode === k ? 'var(--const)' : 'var(--navy-900)');

  return (
    <div className="viz">
      <div className="example-head">
        <div className="seg" role="group" aria-label="اختر النظام">
          {systems.map((s, i) => (
            <button
              key={s.label}
              type="button"
              aria-pressed={which === i}
              onClick={() => {
                setWhich(i);
                setMode(-1);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <Tex block>{sysTex(sys)}</Tex>

      <div className="cramer-tabs" role="tablist" aria-label="أي محدِّدة نحسب؟">
        <button type="button" role="tab" aria-selected={mode === -1} className={`btn btn-sm ${mode === -1 ? 'btn-primary' : 'btn-soft'}`} onClick={() => setMode(-1)}>
          |C|
        </button>
        {sys.vars.map((v, k) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={mode === k}
            className={`btn btn-sm ${mode === k ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setMode(k)}
          >
            <span dir="ltr">
              |C<sub>{v}</sub>|
            </span>
            → {v}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`مصفوفة المعاملات ${mode === -1 ? '' : `بعد استبدال عمود ${sys.vars[mode]} بعمود الثوابت`}`}>
        {/* column headers */}
        {sys.vars.map((v, k) => (
          <text key={`h${k}`} x={colX[k]} y={34} textAnchor="middle" fontSize="16" fontWeight="700" fill={mode === k ? 'var(--const)' : '#64748b'} fontStyle="italic">
            {v}
          </text>
        ))}
        <text x={constX} y={34} textAnchor="middle" fontSize="13" fontWeight="700" fill="#b45309">
          الثوابت
        </text>

        <line x1={colX[0] - 48} y1={52} x2={colX[0] - 48} y2={height - 20} stroke="var(--navy-900)" strokeWidth="4" strokeLinecap="round" />
        <line x1={rightBar} y1={52} x2={rightBar} y2={height - 20} stroke="var(--navy-900)" strokeWidth="4" strokeLinecap="round" />
        <line x1={sepX} y1={52} x2={sepX} y2={height - 20} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 6" />

        {/* replaced column highlight */}
        {sys.vars.map((_, k) => (
          <motion.rect
            key={`hl${k}`}
            x={colX[k] - 36}
            y={56}
            width={72}
            height={height - 82}
            rx={14}
            fill="var(--const-bg)"
            initial={false}
            animate={{ opacity: mode === k ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          />
        ))}

        {/* coefficients */}
        {r.C.map((row, i) =>
          row.map((v, k) => (
            <motion.text
              key={`c${i}${k}-${which}`}
              x={colX[k]}
              y={rowY[i]}
              textAnchor="middle"
              fontSize="26"
              fontWeight="700"
              fill={varColor(k)}
              initial={false}
              animate={{ opacity: mode === k ? 0 : 1, transform: mode === k ? 'translateY(26px)' : 'translateY(0px)' }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
            >
              {v.toString()}
            </motion.text>
          )),
        )}

        {/* constants column (stays) */}
        {r.rhs.map((v, i) => (
          <motion.text
            key={`k${i}-${which}`}
            x={constX}
            y={rowY[i]}
            textAnchor="middle"
            fontSize="26"
            fontWeight="700"
            fill="#b45309"
            initial={false}
            animate={{ opacity: mode === -1 ? 1 : 0.3 }}
          >
            {v.toString()}
          </motion.text>
        ))}

        {/* moving copy of the constants */}
        {r.rhs.map((v, i) => (
          <motion.text
            key={`m${i}-${which}`}
            x={constX}
            y={rowY[i]}
            textAnchor="middle"
            fontSize="26"
            fontWeight="700"
            fill="#b45309"
            initial={false}
            animate={{
              opacity: mode >= 0 ? 1 : 0,
              transform: mode >= 0 ? `translateX(${colX[mode] - constX}px)` : 'translateX(0px)',
            }}
            transition={{ duration: 0.6, ease: EASE_OUT, delay: mode >= 0 ? 0.12 + i * 0.06 : 0 }}
          >
            {v.toString()}
          </motion.text>
        ))}
      </svg>

      <div className="viz-caption" aria-live="polite" style={{ minHeight: '5.5em' }}>
        {mode === -1 ? (
          <>
            <p>
              مصفوفة المعاملات <bdi>C</bdi> هي معاملات المتغيرات فقط. نحسب محدِّدتها أولًا: إذا كانت صفرًا لا نستطيع استعمال القاعدة.
            </p>
            <Tex>{`|C| = ${r.detC.toTex()} ${r.detC.isZero() ? '= 0' : '\\neq 0 \\;\\checkmark'}`}</Tex>
          </>
        ) : (
          <>
            <p>
              لإيجاد <bdi>{sys.vars[mode]}</bdi>: نضع <span className="chip-const">عمود الثوابت</span> مكان عمود معاملات{' '}
              <bdi>{sys.vars[mode]}</bdi>، ثم نقسم المحدِّدة الناتجة على <bdi>|C|</bdi>.
            </p>
            <Tex>{`${sys.vars[mode]} = \\frac{${vmatrix(r.replaced[mode])}}{${r.detC.toTex()}} = \\frac{${r.dets[mode].toTex()}}{${r.detC.toTex()}} = \\mathbf{${r.solution![mode].toTex()}}`}</Tex>
          </>
        )}
      </div>
      <p style={{ textAlign: 'center', fontSize: 'var(--fs-xs)', color: 'var(--ink-3)', marginTop: '0.5rem' }}>
        <span className="tag book">{label}</span>
      </p>
    </div>
  );
}
