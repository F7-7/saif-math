import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { COLOR, det3Expansion, easiestRow, posSign } from "../../math/engine";
import { toMatrix, type Matrix } from "../../math/rational";
import { InlineText } from "../RichText";
import { Tex } from "../Tex";
import { EASE_OUT } from "../ui";

/* Layout (SVG user units). The big matrix on the left, the small 2×2 on the right. */
const CX = [70, 150, 230];
const CY = [65, 135, 205];

/** Side by side on wide screens; on phones the 2×2 moves under the matrix so the numbers stay big. */
const LAYOUT = {
  wide: {
    vb: "0 0 600 270",
    MX: [445, 515],
    MY: [100, 170],
    bars: [402, 558],
    barY: [62, 190],
    coef: [348, 143],
  },
  narrow: {
    vb: "0 0 312 440",
    MX: [180, 250],
    MY: [335, 405],
    bars: [137, 293],
    barY: [297, 425],
    coef: [72, 378],
  },
} as const;
const LAST = 5;

const PRESETS: { key: string; label: string; m: string[][] }[] = [
  {
    key: "book",
    label: "مثال 2 — ص 84",
    m: [
      ["4", "-8", "3"],
      ["-3", "2", "6"],
      ["-4", "5", "9"],
    ],
  },
  {
    key: "zero",
    label: "مصفوفة فيها أصفار",
    m: [
      ["3", "1", "-2"],
      ["0", "4", "0"],
      ["2", "-1", "5"],
    ],
  },
];

const ORDINAL = ["الأول", "الثاني", "الثالث"];
const paint = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
const signWord = (s: "+" | "-") => (s === "+" ? "+" : "−");

/** Shorten a segment so it starts and ends just outside the numbers. */
function seg(x0: number, y0: number, x1: number, y1: number, e = 27) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  return {
    x1: x0 - ux * e,
    y1: y0 - uy * e - 8,
    x2: x1 + ux * e,
    y2: y1 + uy * e - 8,
  };
}

/**
 * Method 2 (expansion by a row), animated one press at a time:
 * the chessboard signs, then for each element its row and column fade out and the
 * four numbers left slide into a small 2×2, solved as main − other.
 */
export function ExpansionViz() {
  const [preset, setPreset] = useState(PRESETS[0]);
  const M: Matrix = toMatrix(preset.m);
  const best = easiestRow(M);
  const [row, setRow] = useState(best);
  const [phase, setPhase] = useState(0);
  const res = det3Expansion(M, row);
  const box = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) =>
      setNarrow(e.contentRect.width < 520),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const L = narrow ? LAYOUT.narrow : LAYOUT.wide;
  const { MX, MY } = L;

  const go = (p: number) => setPhase(Math.max(0, Math.min(LAST, p)));
  const pickRow = (r: number) => {
    setRow(r);
    setPhase((p) => Math.min(p, 1));
  };
  const pickPreset = (p: (typeof PRESETS)[number]) => {
    setPreset(p);
    setRow(easiestRow(toMatrix(p.m)));
    setPhase(0);
  };

  const k = phase >= 2 && phase <= 4 ? phase - 2 : -1; // element being worked on
  const showSigns = phase >= 1;
  const bestHasZero = M[best].some((v) => v.isZero());

  // Numbers left after deleting row `row` and column `k`, with where they land in the 2×2.
  const moving =
    k < 0
      ? []
      : [0, 1, 2]
          .filter((r) => r !== row)
          .flatMap((r, ri) =>
            [0, 1, 2]
              .filter((c) => c !== k)
              .map((c, ci) => ({
                r,
                c,
                ri,
                ci,
                v: M[r][c],
                tone: ri === ci ? COLOR.plus : COLOR.minus,
              })),
          );

  const coefTex = (j: number) =>
    `${res.signs[j] === "-" ? "-" : "+"}\\,${M[row][j].toTexParen()}`;
  const workTex = (j: number) => {
    const [[p, q], [r, t]] = res.minorMatrices[j];
    return `\\begin{aligned} & ${paint(COLOR.pick, coefTex(j))} \\times \\left(${paint(COLOR.plus, `${p.toTex()}(${t.toTex()})`)} - ${paint(COLOR.minus, `${r.toTexParen()}(${q.toTex()})`)}\\right) \\\\ &= ${paint(COLOR.pick, coefTex(j))} \\times ${res.minors[j].toTexParen()} = \\mathbf{${res.terms[j].toTex()}} \\end{aligned}`;
  };

  const caption = (() => {
    if (phase === 0)
      return `نقدر نفكّ المحدِّدة بأي صف، والجواب واحد. الأسهل الصف ${ORDINAL[best]}، لأن ${bestHasZero ? "فيه أصفارًا، وكل صفر يلغي حدًّا كاملًا" : "أرقامه أصغر، فالضرب أسهل"}.`;
    if (phase === 1)
      return `الإشارات مثل رقعة الشطرنج: نبدأ بـ + في الزاوية العليا ثم نبدّل. إشارات الصف ${ORDINAL[row]}: ${res.signs.map(signWord).join(" ثم ")}.`;
    if (k >= 0) {
      const el = M[row][k];
      return el.isZero()
        ? `العنصر صفر، فهذا الحد كله صفر. ما نحتاج نحسب محدِّدته الصغيرة!`
        : `العنصر $${el.toTex()}$ وإشارته $${res.signs[k]}$: نحذف صفه وعموده، والأرقام الأربعة الباقية تكوّن محدِّدة $2\\times 2$.`;
    }
    return "نجمع الحدود الثلاثة، فنحصل على قيمة المحدِّدة.";
  })();

  return (
    <div className="viz exp-viz" ref={box}>
      <div className="example-head" style={{ marginBottom: "0.25rem" }}>
        <span className="tag extra">إثرائي: الفكّ بأي صف</span>
        <div className="exp-presets">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              className="btn btn-sm btn-ghost"
              aria-pressed={preset.key === p.key}
              onClick={() => pickPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="exp-rows-wrap">
        <span className="exp-rows-label" id="exp-rows-label">
          الصف:
        </span>
        <div
          className="seg exp-rows"
          role="group"
          aria-labelledby="exp-rows-label"
        >
          {[0, 1, 2].map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={row === r}
              onClick={() => pickRow(r)}
            >
              <span className="sr-only">الصف </span>
              {ORDINAL[r]}
              {r === best && <span className="best"> الأسهل</span>}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox={L.vb}
        style={{ direction: "ltr" }}
        role="img"
        aria-label={`رسم متحرك لفكّ محدِّدة 3×3 باستعمال الصف ${ORDINAL[row]}`}
      >
        <line
          x1="28"
          y1="25"
          x2="28"
          y2="245"
          stroke="var(--navy-900)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="284"
          y1="25"
          x2="284"
          y2="245"
          stroke="var(--navy-900)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* the chosen row */}
        <motion.rect
          x={34}
          width={242}
          height={56}
          rx={14}
          fill="#ffedd5"
          initial={false}
          animate={{ y: CY[row] - 37, opacity: showSigns ? 1 : 0.55 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
        />

        {/* strike-through of the deleted row and column */}
        {k >= 0 && (
          <g
            key={`strike-${row}-${k}`}
            stroke={COLOR.pick}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.55"
          >
            <motion.line
              x1={40}
              y1={CY[row] - 9}
              x2={270}
              y2={CY[row] - 9}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4 }}
            />
            <motion.line
              x1={CX[k]}
              y1={32}
              x2={CX[k]}
              y2={240}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            />
          </g>
        )}

        {/* the numbers, with their position signs */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const isEl = k >= 0 && r === row && c === k;
            const deleted = k >= 0 && !isEl && (r === row || c === k);
            const sg = posSign(r, c);
            return (
              <g key={`${r}-${c}`}>
                <motion.text
                  x={CX[c]}
                  y={CY[r]}
                  textAnchor="middle"
                  fontSize="27"
                  fontWeight="700"
                  fill={
                    isEl || (r === row && k < 0 && showSigns)
                      ? COLOR.pick
                      : "var(--navy-900)"
                  }
                  initial={false}
                  animate={{ opacity: deleted ? 0.2 : 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {M[r][c].toString()}
                </motion.text>
                <motion.g
                  initial={false}
                  animate={{ opacity: showSigns ? (deleted ? 0.25 : 1) : 0 }}
                  transition={{
                    duration: 0.3,
                    delay: showSigns && phase === 1 ? (r * 3 + c) * 0.05 : 0,
                  }}
                >
                  <circle
                    cx={CX[c] + 31}
                    cy={CY[r] - 26}
                    r={11}
                    fill={r === row ? COLOR.pick : "#e2e8f0"}
                  />
                  <text
                    x={CX[c] + 31}
                    y={CY[r] - 20}
                    textAnchor="middle"
                    fontSize="17"
                    fontWeight="800"
                    fill={r === row ? "#fff" : "#334155"}
                  >
                    {signWord(sg)}
                  </text>
                </motion.g>
              </g>
            );
          }),
        )}

        {/* the small 2×2: its numbers slide over from the big matrix */}
        {k >= 0 && (
          <g key={`minor-${preset.key}-${row}-${k}-${narrow}`}>
            <motion.text
              x={L.coef[0]}
              y={L.coef[1]}
              textAnchor="middle"
              fontSize="25"
              fontWeight="800"
              fill={COLOR.pick}
              initial={{
                opacity: 0,
                transform: `translate(${CX[k] - L.coef[0]}px, ${CY[row] - L.coef[1]}px)`,
              }}
              animate={{ opacity: 1, transform: "translate(0px, 0px)" }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              {`${signWord(res.signs[k])}(${M[row][k].toString()})`}
            </motion.text>
            {L.bars.map((x) => (
              <line
                key={x}
                x1={x}
                y1={L.barY[0]}
                x2={x}
                y2={L.barY[1]}
                stroke="var(--navy-900)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            ))}
            <motion.line
              {...seg(MX[0], MY[0], MX[1], MY[1])}
              stroke={COLOR.plus}
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.35 }}
              transition={{ duration: 0.5, delay: 0.8 }}
            />
            <motion.line
              {...seg(MX[1], MY[0], MX[0], MY[1])}
              stroke={COLOR.minus}
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.35 }}
              transition={{ duration: 0.5, delay: 1 }}
            />
            {moving.map((n) => (
              <motion.text
                key={`${n.r}-${n.c}`}
                x={MX[n.ci]}
                y={MY[n.ri]}
                textAnchor="middle"
                fontSize="25"
                fontWeight="700"
                fill={n.tone}
                initial={{
                  opacity: 0.4,
                  transform: `translate(${CX[n.c] - MX[n.ci]}px, ${CY[n.r] - MY[n.ri]}px)`,
                }}
                animate={{ opacity: 1, transform: "translate(0px, 0px)" }}
                transition={{
                  duration: 0.7,
                  ease: EASE_OUT,
                  delay: 0.15 + (n.ri * 2 + n.ci) * 0.07,
                }}
              >
                {n.v.toString()}
              </motion.text>
            ))}
          </g>
        )}
      </svg>

      <div className="legend" aria-hidden="true">
        <span>
          <i style={{ background: COLOR.pick }} />
          الصف المختار وإشاراته
        </span>
        <span>
          <i style={{ background: COLOR.plus }} />
          القطر الرئيس
        </span>
        <span>
          <i style={{ background: COLOR.minus }} />
          القطر الآخر
        </span>
      </div>

      <div className="viz-caption" aria-live="polite">
        <p>
          <InlineText text={caption} />
        </p>
        <motion.div
          key={`${preset.key}-${row}-${phase}`}
          initial={{ opacity: 0, transform: 'translateY(6px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          // the worked line waits until the numbers have landed in the 2×2
          transition={{ duration: 0.3, ease: EASE_OUT, delay: k >= 0 ? 0.6 : 0 }}
        >
          {phase === 1 && (
            <Tex
              block
            >{`${res.signs.map((s, j) => paint(COLOR.pick, `${s}${M[row][j].toTexParen()}`)).join("\\quad ")}`}</Tex>
          )}
          {k >= 0 && <Tex block>{workTex(k)}</Tex>}
          {phase === LAST && (
            <Tex block>{`${res.terms[0].toTex()} ${res.terms
              .slice(1)
              .map((t) =>
                t.isNegative() ? `- ${t.abs().toTex()}` : `+ ${t.toTex()}`,
              )
              .join(" ")} = \\mathbf{${res.value.toTex()}}`}</Tex>
          )}
        </motion.div>
      </div>

      <div className="viz-controls">
        <div className="btn-row">
          {phase < LAST ? (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => go(phase + 1)}
            >
              خطوة
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => go(0)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              من البداية
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-soft"
            aria-label="الخطوة السابقة"
            onClick={() => go(phase - 1)}
            disabled={phase === 0}
          >
            <ChevronRight size={18} aria-hidden="true" />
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
