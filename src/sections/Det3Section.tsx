import { CheckSquare, Info } from 'lucide-react';
import { useState } from 'react';
import { Challenge } from '../components/Challenge';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { Concept, Reveal, SectionHead } from '../components/ui';
import { Det3Viz } from '../components/viz/Det3Viz';
import { CHECK_2A, CHECK_2B, EXAMPLE_2 } from '../content/book';
import { detChallenge } from '../content/factory';
import { det3Diagonal, det3Expansion, vmatrix } from '../math/engine';
import { toMatrix } from '../math/rational';

const M = toMatrix(EXAMPLE_2);
const diag = det3Diagonal(M);
const exp = det3Expansion(M);

const c2a = detChallenge('check-2a', CHECK_2A, { source: 'تحقق من فهمك 2A — ص 85' });
const c2b = detChallenge('check-2b', CHECK_2B, { source: 'تحقق من فهمك 2B — ص 85' });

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
          lead={
            <>
              تسمى محدِّدات المصفوفات من الرتبة <bdi>3×3</bdi> محدِّدات الدرجة الثالثة، ويمكنك حسابها باستعمال <strong>قاعدة الأقطار</strong> أو
              باستعمال <strong>محدِّدة المصفوفة 2×2</strong>.
            </>
          }
        />

        <div className="grid-2">
          <Reveal className="stack">
            <Concept title="حساب محدِّدة المصفوفة 3×3">
              <dl>
                <div>
                  <dt>الطريقة الأولى: قاعدة الأقطار</dt>
                  <dd>
                    <ol style={{ margin: '0.25rem 0 0', paddingInlineStart: '1.2rem' }}>
                      <li>أعد كتابة العمود الأول والثاني عن يمين المحدِّدة.</li>
                      <li>
                        أوجد حاصل ضرب عناصر <span className="chip-plus">القطر الرئيس</span> وثلاثيات العناصر على الموازيات، ثم اجمع.
                      </li>
                      <li>
                        أوجد حاصل ضرب عناصر <span className="chip-minus">القطر الآخر</span> وثلاثيات العناصر على الموازيات، ثم اجمع.
                      </li>
                      <li>لإيجاد قيمة المحدِّدة نطرح ناتج الخطوة 3 من ناتج الخطوة 2.</li>
                    </ol>
                  </dd>
                </div>
                <div>
                  <dt>الطريقة الثانية: باستعمال محدِّدة المصفوفة 2×2</dt>
                  <dd>
                    <Tex block>
                      {
                        '\\begin{vmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{vmatrix} = a\\begin{vmatrix} e & f \\\\ h & i\\end{vmatrix} - b\\begin{vmatrix} d & f \\\\ g & i\\end{vmatrix} + c\\begin{vmatrix} d & e \\\\ g & h\\end{vmatrix}'
                      }
                    </Tex>
                  </dd>
                </div>
              </dl>
            </Concept>
            <div className="note">
              <Info size={18} aria-hidden="true" />
              <p>
                <strong>إرشادات للدراسة:</strong> يمكن استعمال قاعدة الأقطار <strong>فقط</strong> للمصفوفات من الرتبة <bdi>3×3</bdi>.
              </p>
            </div>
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
                  أولًا: قاعدة الأقطار
                </button>
                <button type="button" role="tab" aria-selected={method === 'exp'} onClick={() => setMethod('exp')}>
                  ثانيًا: محدِّدات 2×2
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
                    {method === 'exp' && ' — نفس الناتج بالطريقتين ✓'}
                  </span>
                }
              />
            </div>
          </div>
        </Reveal>

        <Reveal>
          <h3 className="check-title">
            <CheckSquare size={22} aria-hidden="true" />
            تحقق من فهمك
          </h3>
          <div className="check-grid">
            <Challenge data={c2a} compact />
            <Challenge data={c2b} compact />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
