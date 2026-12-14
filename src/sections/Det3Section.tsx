import { CheckSquare } from 'lucide-react';
import { useState } from 'react';
import { Challenge } from '../components/Challenge';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { Concept, Reveal, SectionHead } from '../components/ui';
import { Det3Viz } from '../components/viz/Det3Viz';
import { CHECK_2A, EXAMPLE_2 } from '../content/book';
import { detChallenge } from '../content/factory';
import { det3Diagonal, det3Expansion, vmatrix } from '../math/engine';
import { toMatrix } from '../math/rational';

const M = toMatrix(EXAMPLE_2);
const diag = det3Diagonal(M);
const exp = det3Expansion(M);

const c2a = detChallenge('check-2a', CHECK_2A, { source: 'تحقق من فهمك 2A — ص 85' });

export function Det3Section() {
  const [method, setMethod] = useState<'diag' | 'exp'>('diag');
  return (
    <section className="section" id="det3" aria-labelledby="det3-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="02"
          pages="84–85"
          title={<span id="det3-title">محدِّدة الدرجة الثالثة</span>}
          en="Third-order determinant · Diagonal rule"
          lead="نفس فكرة 2×2، لكن بثلاثة أقطار في كل اتجاه. الطريقة اسمها قاعدة الأقطار."
        />

        <div className="grid-2">
          <Reveal className="stack">
            <Concept title="قاعدة الأقطار في 4 خطوات">
              <ol className="easy-steps">
                <li>انسخ العمود الأول والثاني على يمين المحدِّدة.</li>
                <li>
                  اضرب كل <span className="chip-plus">قطر نازل</span> واجمع النواتج.
                </li>
                <li>
                  اضرب كل <span className="chip-minus">قطر صاعد</span> واجمع النواتج.
                </li>
                <li>المحدِّدة = مجموع النازل − مجموع الصاعد.</li>
              </ol>
            </Concept>
            <details className="more">
              <summary>طريقة ثانية (اختيارية): باستعمال محدِّدات 2×2</summary>
              <Tex block>
                {
                  '\\begin{vmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{vmatrix} = a\\begin{vmatrix} e & f \\\\ h & i\\end{vmatrix} - b\\begin{vmatrix} d & f \\\\ g & i\\end{vmatrix} + c\\begin{vmatrix} d & e \\\\ g & h\\end{vmatrix}'
                }
              </Tex>
              <p className="muted">انتبه للإشارات: + ثم − ثم +.</p>
            </details>
          </Reveal>
          <Reveal delay={0.1}>
            <Det3Viz initial={EXAMPLE_2} label="محدِّدة المثال 2 — ص 84" />
          </Reveal>
        </div>

        <Reveal>
          <div className="panel">
            <div className="example-head">
              <h3>
                <span className="tag book">مثال 2 — ص 84</span>
                حساب محدِّدة المصفوفة 3×3
              </h3>
              <div className="seg" role="tablist" aria-label="طريقة الحل">
                <button type="button" role="tab" aria-selected={method === 'diag'} onClick={() => setMethod('diag')}>
                  قاعدة الأقطار
                </button>
                <button type="button" role="tab" aria-selected={method === 'exp'} onClick={() => setMethod('exp')}>
                  محدِّدات 2×2
                </button>
              </div>
            </div>
            <p className="example-prompt">أوجد قيمة المحدِّدة باستعمال قاعدة الأقطار، ثم باستعمال محدِّدة المصفوفة 2×2:</p>
            <Tex block>{vmatrix(M)}</Tex>
            <div role="tabpanel" style={{ marginTop: '1rem' }}>
              <StepByStep
                key={method}
                steps={method === 'diag' ? diag.steps : exp.steps}
                result={
                  <span className="result-pill">
                    قيمة المحدِّدة = <Tex>{diag.value.toTex()}</Tex>
                  </span>
                }
              />
            </div>
          </div>
        </Reveal>

        <Reveal>
          <h3 className="check-title">
            <CheckSquare size={22} aria-hidden="true" />
            جرّب بنفسك
          </h3>
          <Challenge data={c2a} />
        </Reveal>
      </div>
    </section>
  );
}
