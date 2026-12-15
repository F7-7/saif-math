import { CheckSquare } from 'lucide-react';
import { useState } from 'react';
import { Challenge } from '../components/Challenge';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { Concept, Reveal, SectionHead } from '../components/ui';
import { Det3Viz } from '../components/viz/Det3Viz';
import { ExpansionViz } from '../components/viz/ExpansionViz';
import { CHECK_2A, EXAMPLE_2 } from '../content/book';
import { detChallenge } from '../content/factory';
import { det3Diagonal, det3Expansion, vmatrix } from '../math/engine';
import { toMatrix } from '../math/rational';

const M = toMatrix(EXAMPLE_2);
const diag = det3Diagonal(M);
const exp = det3Expansion(M); // book: first row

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
          en="Third-order determinant · Two methods"
          lead="لحساب محدِّدة 3×3 عندنا طريقتان، والاثنتان تعطيان نفس الجواب: قاعدة الأقطار، أو تحويلها إلى محدِّدات 2×2. اختر الطريقة التي ترتاح لها، واستعمل الثانية للتأكد."
        />

        <div className="grid-2">
          <Reveal className="stack">
            <Concept label="الطريقة 1" title="قاعدة الأقطار في 4 خطوات">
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
              <p className="method-note">تشوفها متحركة في مثال 2 تحت.</p>
            </Concept>
          </Reveal>
          <Reveal delay={0.1}>
            <Concept label="الطريقة 2" title="باستعمال محدِّدات 2×2 (عناصر الصف الأول)">
              <div className="method-2">
                <ol className="easy-steps">
                  <li>
                    لكل موقع إشارة ثابتة مثل <b>رقعة الشطرنج</b>: نبدأ بـ <span className="chip-sign">+</span> في الزاوية العليا ثم نبدّل
                    (الجدول تحت).
                  </li>
                  <li>
                    اختر صفًا. الكتاب يستعمل الصف الأول، لكن <b>أي صف يعطي نفس الجواب</b>
                    <span className="tag extra inline">إثرائي</span>. الأسهل الصف الذي فيه <b>صفر</b> أو <b>أرقام صغيرة</b>، لأن كل صفر يلغي
                    حدًّا كاملًا.
                  </li>
                  <li>خذ كل عنصر في هذا الصف، واحذف صفه وعموده، فتبقى محدِّدة 2×2 صغيرة.</li>
                  <li>
                    احسب كل محدِّدة صغيرة مثل ما تعلّمنا: <span className="chip-plus">القطر الرئيس</span> −{' '}
                    <span className="chip-minus">القطر الآخر</span>.
                  </li>
                  <li>اضرب كل عنصر بإشارته من الجدول في محدِّدته الصغيرة، واجمع الثلاثة.</li>
                </ol>
                <div className="stack">
                  <p className="method-note">جدول الإشارات:</p>
                  <Tex block label="جدول الإشارات: الصف الأول + − +، الصف الثاني − + −، الصف الثالث + − +">
                    {'\\begin{vmatrix} + & - & + \\\\ - & + & - \\\\ + & - & + \\end{vmatrix}'}
                  </Tex>
                  <p className="method-note">بالصف الأول (طريقة الكتاب):</p>
                  <Tex block label="قانون الطريقة الثانية">
                    {
                      '\\begin{vmatrix} \\textcolor{#c2410c}{a} & \\textcolor{#c2410c}{b} & \\textcolor{#c2410c}{c} \\\\ d & e & f \\\\ g & h & i \\end{vmatrix} = \\textcolor{#c2410c}{+a}\\begin{vmatrix} e & f \\\\ h & i\\end{vmatrix} \\textcolor{#c2410c}{-\\,b}\\begin{vmatrix} d & f \\\\ g & i\\end{vmatrix} \\textcolor{#c2410c}{+\\,c}\\begin{vmatrix} d & e \\\\ g & h\\end{vmatrix}'
                    }
                  </Tex>
                </div>
              </div>
            </Concept>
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
                  الطريقة 1: الأقطار
                </button>
                <button type="button" role="tab" aria-selected={method === 'exp'} onClick={() => setMethod('exp')}>
                  الطريقة 2: محدِّدات 2×2
                </button>
              </div>
            </div>
            <p className="example-prompt">أوجد قيمة المحدِّدة باستعمال قاعدة الأقطار، ثم باستعمال محدِّدة المصفوفة 2×2:</p>
            <Tex block>{vmatrix(M)}</Tex>
            <div role="tabpanel" style={{ marginTop: '1rem' }}>
              {method === 'diag' ? (
                <div className="stack">
                  <Det3Viz key="diag" initial={EXAMPLE_2} label="مثال 2 — ص 84" fixed />
                  <details className="more">
                    <summary>الخطوات مكتوبة</summary>
                    <StepByStep
                      steps={diag.steps}
                      result={
                        <span className="result-pill">
                          قيمة المحدِّدة = <Tex>{diag.value.toTex()}</Tex>
                        </span>
                      }
                    />
                  </details>
                </div>
              ) : (
                <div className="stack">
                  <ExpansionViz key="exp" bookRow={0} />
                  <details className="more">
                    <summary>الخطوات مكتوبة</summary>
                    <StepByStep
                      steps={exp.steps}
                      result={
                        <span className="result-pill">
                          قيمة المحدِّدة = <Tex>{exp.value.toTex()}</Tex>
                        </span>
                      }
                    />
                  </details>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal>
          <ExpansionViz />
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
