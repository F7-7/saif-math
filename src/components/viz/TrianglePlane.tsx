import { motion } from 'motion/react';
import { AlertTriangle, Info } from 'lucide-react';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { triangleArea, vmatrix } from '../../math/engine';
import { R, Rational } from '../../math/rational';
import { Tex } from '../Tex';

const XMIN = -8;
const XMAX = 14;
const YMIN = -6;
const YMAX = 16;
const U = 20;
const PAD = 22;
const W = (XMAX - XMIN) * U + PAD * 2;
const H = (YMAX - YMIN) * U + PAD * 2;
const X = (x: number) => PAD + (x - XMIN) * U;
const Y = (y: number) => PAD + (YMAX - y) * U;

type Pt = [number, number];
const COLORS = ['#2563eb', '#0891b2', '#7c3aed'];
const NAMES = ['A', 'B', 'C'];

const PRESETS: { label: string; pts: Pt[]; note: string }[] = [
  { label: 'مثال 3: إقليم النمر', pts: [[0, 0], [4, 12], [-2, 8]], note: 'الإحداثيات بالكيلومترات (الكتاب ص 85).' },
  { label: 'شكل المفهوم الأساسي', pts: [[-4, 3], [3, 1], [-2, -2]], note: 'المثلث المرسوم في صندوق «مفهوم أساسي» (ص 85).' },
];

export function TrianglePlane() {
  const [pts, setPts] = useState<Pt[]>(PRESETS[0].pts);
  const [preset, setPreset] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const P = pts.map(([x, y]) => [R(x), R(y)] as [Rational, Rational]);
  const t = triangleArea(P[0], P[1], P[2]);

  const toPlane = (e: PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const p = pt.matrixTransform(ctm.inverse());
    const x = Math.round((p.x - PAD) / U + XMIN);
    const y = Math.round(YMAX - (p.y - PAD) / U);
    return [Math.max(XMIN, Math.min(XMAX, x)), Math.max(YMIN, Math.min(YMAX, y))] as Pt;
  };

  const move = (i: number, p: Pt) => {
    setPts((old) => old.map((q, j) => (j === i ? p : q)));
    setPreset(-1);
  };

  const onKey = (i: number) => (e: KeyboardEvent) => {
    const d: Record<string, Pt> = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    const [x, y] = pts[i];
    move(i, [Math.max(XMIN, Math.min(XMAX, x + v[0])), Math.max(YMIN, Math.min(YMAX, y + v[1]))]);
  };

  const poly = pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');

  return (
    <div className="grid-2 wide-start plane">
      <div className="viz">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="application"
          aria-label="مستوى إحداثي تفاعلي: اسحب رؤوس المثلث أو استعمل الأسهم بعد التركيز على رأس"
          onPointerMove={(e) => {
            if (drag === null) return;
            const p = toPlane(e);
            if (p && (p[0] !== pts[drag][0] || p[1] !== pts[drag][1])) move(drag, p);
          }}
          onPointerUp={() => setDrag(null)}
          onPointerCancel={() => setDrag(null)}
        >
          {/* grid */}
          {Array.from({ length: XMAX - XMIN + 1 }, (_, i) => XMIN + i).map((x) => (
            <line key={`gx${x}`} x1={X(x)} y1={Y(YMIN)} x2={X(x)} y2={Y(YMAX)} stroke={x % 2 === 0 ? '#e2e8f0' : '#f1f5f9'} strokeWidth="1" />
          ))}
          {Array.from({ length: YMAX - YMIN + 1 }, (_, i) => YMIN + i).map((y) => (
            <line key={`gy${y}`} x1={X(XMIN)} y1={Y(y)} x2={X(XMAX)} y2={Y(y)} stroke={y % 2 === 0 ? '#e2e8f0' : '#f1f5f9'} strokeWidth="1" />
          ))}
          {/* axes */}
          <line x1={X(XMIN)} y1={Y(0)} x2={X(XMAX)} y2={Y(0)} stroke="#475569" strokeWidth="1.6" />
          <line x1={X(0)} y1={Y(YMIN)} x2={X(0)} y2={Y(YMAX)} stroke="#475569" strokeWidth="1.6" />
          <text x={X(XMAX) - 4} y={Y(0) - 8} fontSize="14" fill="#475569" textAnchor="end">
            x
          </text>
          <text x={X(0) + 8} y={Y(YMAX) + 14} fontSize="14" fill="#475569">
            y
          </text>
          <text x={X(0) - 6} y={Y(0) + 16} fontSize="12" fill="#64748b" textAnchor="end">
            O
          </text>
          {[-6, -4, -2, 2, 4, 6, 8, 10, 12].map((x) => (
            <text key={`tx${x}`} x={X(x)} y={Y(0) + 16} fontSize="10.5" fill="#94a3b8" textAnchor="middle">
              {x}
            </text>
          ))}
          {[-4, -2, 2, 4, 6, 8, 10, 12, 14].map((y) => (
            <text key={`ty${y}`} x={X(0) - 6} y={Y(y) + 4} fontSize="10.5" fill="#94a3b8" textAnchor="end">
              {y}
            </text>
          ))}

          {/* triangle */}
          <motion.polygon
            points={poly}
            fill={t.collinear ? 'rgba(220,38,38,0.08)' : 'rgba(37,99,235,0.16)'}
            stroke={t.collinear ? '#dc2626' : '#2563eb'}
            strokeWidth="2.5"
            strokeLinejoin="round"
            initial={false}
            animate={{ points: poly }}
            transition={{ duration: drag === null ? 0.35 : 0 }}
          />

          {/* vertices */}
          {pts.map(([x, y], i) => (
            <g
              key={i}
              className="vertex"
              tabIndex={0}
              role="slider"
              aria-label={`الرأس ${NAMES[i]}: (${x}, ${y}). استعمل الأسهم لتحريكه`}
              aria-valuetext={`(${x}, ${y})`}
              onKeyDown={onKey(i)}
              onPointerDown={(e) => {
                (e.currentTarget.ownerSVGElement as SVGSVGElement).setPointerCapture(e.pointerId);
                setDrag(i);
              }}
            >
              <circle className="halo" cx={X(x)} cy={Y(y)} r="16" fill="transparent" stroke="transparent" />
              <circle cx={X(x)} cy={Y(y)} r="9" fill={COLORS[i]} stroke="#fff" strokeWidth="3" />
              <text
                x={X(x) + (x > 10 ? -12 : 12)}
                y={Y(y) - 12}
                fontSize="13"
                fontWeight="700"
                fill={COLORS[i]}
                textAnchor={x > 10 ? 'end' : 'start'}
                style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 4 }}
              >
                {NAMES[i]}({x}, {y})
              </text>
            </g>
          ))}
        </svg>
        <p className="viz-caption" style={{ minHeight: 0 }}>
          اسحب أي رأس، أو اضغط عليه ثم استعمل الأسهم. لاحظ كيف تتغير المحدِّدة والمساحة فورًا.
        </p>
      </div>

      <div className="readout">
        <div className="seg" role="group" aria-label="أمثلة جاهزة">
          {PRESETS.map((p, i) => (
            <button
              key={p.label}
              type="button"
              aria-pressed={preset === i}
              onClick={() => {
                setPts(p.pts);
                setPreset(i);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        {preset >= 0 && <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-3)' }}>{PRESETS[preset].note}</p>}

        <div className="coords">
          {pts.map(([x, y], i) => (
            <span className="coord-chip" key={i}>
              <b style={{ background: COLORS[i] }}>{NAMES[i]}</b>
              <bdi>
                ({x}, {y})
              </bdi>
            </span>
          ))}
        </div>

        <div className="panel">
          <Tex block>{`A = \\frac{1}{2}\\left|${vmatrix(t.matrix)}\\right|`}</Tex>
          <Tex block>{`\\text{det} = ${t.det.toTex()} \\quad\\Rightarrow\\quad A = \\frac{1}{2}\\,|${t.det.toTex()}|`}</Tex>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
            <span style={{ color: 'var(--ink-3)', fontWeight: 600 }}>المساحة</span>
            <motion.span key={t.area.toString()} className="area-big" initial={{ opacity: 0.4 }} animate={{ opacity: 1 }}>
              <bdi>{t.area.toExactDecimal() ?? t.area.toString()}</bdi>
            </motion.span>
            <span style={{ color: 'var(--ink-3)' }}>{preset === 0 ? 'km²' : 'وحدة مربعة'}</span>
          </div>
        </div>

        {t.collinear ? (
          <div className="note warn">
            <AlertTriangle size={18} aria-hidden="true" />
            <p>
              <strong>المحدِّدة = 0:</strong> النقاط الثلاث على استقامة واحدة، فلا يتكوّن مثلث ومساحته صفر.
            </p>
          </div>
        ) : (
          <div className="note">
            <Info size={18} aria-hidden="true" />
            <p>
              إشارة المحدِّدة الآن <strong>{t.det.isNegative() ? 'سالبة' : 'موجبة'}</strong>. جرّب تبديل ترتيب رأسين: تنعكس الإشارة لكن المساحة لا تتغيّر،
              ولهذا نأخذ <strong>القيمة المطلقة</strong>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
