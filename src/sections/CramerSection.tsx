import { AlertTriangle, CheckSquare, Info } from 'lucide-react';
import { Challenge } from '../components/Challenge';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { Concept, Reveal, SectionHead } from '../components/ui';
import { CramerViz } from '../components/viz/CramerViz';
import { CHECK_4A, CHECK_4B, CHECK_5A, CHECK_5B, EXAMPLE_4, EXAMPLE_5 } from '../content/book';
import { solveSystem, systemChallenge, sysTex } from '../content/factory';

const ex4 = solveSystem(EXAMPLE_4);
const ex5 = solveSystem(EXAMPLE_5);
const singular = { coeffs: [['1', '2'], ['2', '4']], rhs: ['3', '6'], vars: ['x', 'y'] };
const sing = solveSystem(singular);

const c4a = systemChallenge('check-4a', CHECK_4A, { source: 'تحقق من فهمك 4A — ص 87' });
const c4b = systemChallenge('check-4b', CHECK_4B, { source: 'تحقق من فهمك 4B — ص 87' });
const c5a = systemChallenge('check-5a', CHECK_5A, {
  source: 'تحقق من فهمك 5A — ص 88',
  explain: 'لاحظ أن الحل هنا كسري بحسب الأعداد المطبوعة في الكتاب.',
});
const c5b = systemChallenge('check-5b', CHECK_5B, { source: 'تحقق من فهمك 5B — ص 88' });

export function CramerSection() {
  return (
    <section className="section" id="cramer" aria-labelledby="cramer-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="04"
          pages="86–88"
          title={<span id="cramer-title">قاعدة كرامر</span>}
          en="Cramer's Rule"
          lead={
            <>
              تسمى المصفوفة التي عناصرها معاملات المتغيرات في نظام معادلات بعدة متغيرات (بعد ترتيب النظام){' '}
              <strong>مصفوفة المعاملات</strong>. ومنها نحل النظام بمحدِّدات فقط.
            </>
          }
        />

        <Reveal className="grid-2">
          <div className="stack">
            <div className="panel">
              <p className="panel-title">متى نستعمل قاعدة كرامر؟</p>
              <p style={{ color: 'var(--ink-2)' }}>
                يمكنك استعمال المحدِّدات لحل أنظمة معادلات: إذا كانت قيمة المحدِّدة لمصفوفة المعاملات <strong>لا تساوي صفرًا</strong> فإن للنظام{' '}
                <strong>حلًّا وحيدًا</strong>. وإذا كانت قيمة المحدِّدة <strong>صفرًا</strong>، فإما أن يكون للنظام عدد لانهائي من الحلول أو لا حل له.
                وهنالك طريقة لحل أنظمة المعادلات الخطية تُسمى <strong>قاعدة كرامر</strong>.
              </p>
            </div>
            <Concept title="قاعدة كرامر (نظام معادلتين)">
              <p style={{ color: 'var(--ink-2)' }}>
                إذا كانت <Tex>{'C'}</Tex> مصفوفة المعاملات للنظام:
              </p>
              <Tex block>{'\\begin{aligned} ax + by &= m \\\\ fx + gy &= n \\end{aligned} \\qquad C = \\begin{bmatrix} a & b \\\\ f & g \\end{bmatrix}'}</Tex>
              <p style={{ color: 'var(--ink-2)' }}>فإن حل هذا النظام هو:</p>
              <Tex block>
                {
                  'x = \\frac{\\begin{vmatrix} \\color{#d97706}{m} & b \\\\ \\color{#d97706}{n} & g \\end{vmatrix}}{|C|}, \\qquad y = \\frac{\\begin{vmatrix} a & \\color{#d97706}{m} \\\\ f & \\color{#d97706}{n} \\end{vmatrix}}{|C|}'
                }
              </Tex>
              <p style={{ color: 'var(--ink-2)' }}>
                وذلك إذا كانت <Tex>{'|C| \\neq 0'}</Tex>.
              </p>
            </Concept>
          </div>
          <div className="stack">
            <CramerViz
              systems={[
                { label: 'مثال 4 — ص 86', sys: EXAMPLE_4 },
                { label: 'مثال 5 — ص 87', sys: EXAMPLE_5 },
              ]}
            />
            <div className="note">
              <Info size={18} aria-hidden="true" />
              <p>
                <strong>الفكرة كلها في حركة واحدة:</strong> لإيجاد أي متغير، ضع <span className="chip-const">عمود الثوابت</span> مكان عمود معاملات ذلك المتغير،
                واحسب المحدِّدة، ثم اقسم على <bdi>|C|</bdi>.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="panel">
            <div className="example-head">
              <h3>
                <span className="tag book">مثال 4 — ص 86</span>
                حل نظام من معادلتين
              </h3>
            </div>
            <p className="example-prompt">حل النظام الآتي باستعمال قاعدة كرامر:</p>
            <Tex block>{sysTex(EXAMPLE_4)}</Tex>
            <StepByStep
              steps={ex4.steps}
              checks={ex4.checks}
              result={
                <span className="result-pill">
                  حل النظام هو <Tex>{`(${ex4.solution!.map((v) => v.toTex()).join(', ')})`}</Tex>
                </span>
              }
            />
          </div>
        </Reveal>

        <Reveal>
          <div className="panel">
            <div className="example-head">
              <h3>
                متى تفشل القاعدة؟
                <span className="tag extra">مثال إضافي (ليس من الكتاب)</span>
              </h3>
            </div>
            <div className="grid-2">
              <Tex block>{sysTex(singular)}</Tex>
              <div className="note warn">
                <AlertTriangle size={18} aria-hidden="true" />
                <p>
                  هنا <Tex>{`|C| = ${sing.detC.toTex()}`}</Tex>، فلا يمكن القسمة على <bdi>|C|</bdi> ولا يكون للنظام حل وحيد. المعادلة الثانية هي ضعف الأولى،
                  لذلك للنظام عدد لانهائي من الحلول. <strong>إرشاد للدراسة (ص 86):</strong> عندما تكون قيمة محدِّدة مصفوفة المعاملات صفرًا، فإنه لا يكون للنظام حل وحيد.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <h3 className="check-title">
            <CheckSquare size={22} aria-hidden="true" />
            تحقق من فهمك
          </h3>
          <div className="check-grid">
            <Challenge data={c4a} compact />
            <Challenge data={c4b} compact />
          </div>
        </Reveal>

        <Reveal>
          <Concept title="استعمال قاعدة كرامر لحل نظام من ثلاث معادلات">
            <p style={{ color: 'var(--ink-2)' }}>
              إذا كانت <Tex>{'C'}</Tex> مصفوفة المعاملات للنظام:
            </p>
            <div className="tex-row">
              <Tex block>{'\\begin{aligned} ax + by + cz &= m \\\\ fx + gy + hz &= n \\\\ jx + ky + \\ell z &= p \\end{aligned}'}</Tex>
              <Tex block>{'C = \\begin{bmatrix} a & b & c \\\\ f & g & h \\\\ j & k & \\ell \\end{bmatrix}'}</Tex>
            </div>
            <p style={{ color: 'var(--ink-2)' }}>فإن حل هذا النظام هو:</p>
            <div className="tex-row">
              <Tex block>{'x = \\frac{\\begin{vmatrix} \\color{#d97706}{m} & b & c \\\\ \\color{#d97706}{n} & g & h \\\\ \\color{#d97706}{p} & k & \\ell \\end{vmatrix}}{|C|}'}</Tex>
              <Tex block>{'y = \\frac{\\begin{vmatrix} a & \\color{#d97706}{m} & c \\\\ f & \\color{#d97706}{n} & h \\\\ j & \\color{#d97706}{p} & \\ell \\end{vmatrix}}{|C|}'}</Tex>
              <Tex block>{'z = \\frac{\\begin{vmatrix} a & b & \\color{#d97706}{m} \\\\ f & g & \\color{#d97706}{n} \\\\ j & k & \\color{#d97706}{p} \\end{vmatrix}}{|C|}'}</Tex>
            </div>
            <p style={{ color: 'var(--ink-2)' }}>
              وذلك إذا كانت <Tex>{'|C| \\neq 0'}</Tex>.
            </p>
          </Concept>
        </Reveal>

        <Reveal>
          <div className="panel">
            <div className="example-head">
              <h3>
                <span className="tag book">مثال 5 — ص 87</span>
                حل نظام من ثلاث معادلات
              </h3>
            </div>
            <p className="example-prompt">حل النظام الآتي باستعمال قاعدة كرامر:</p>
            <Tex block>{sysTex(EXAMPLE_5)}</Tex>
            <StepByStep
              steps={ex5.steps}
              checks={ex5.checks}
              result={
                <span className="result-pill">
                  وعليه يكون حل النظام هو <Tex>{`(${ex5.solution!.map((v) => v.toTex()).join(', ')})`}</Tex>
                </span>
              }
            />
            <div className="note" style={{ marginTop: '1rem' }}>
              <Info size={18} aria-hidden="true" />
              <p>
                <strong>التحقق من الحل:</strong> للتحقق من الحل، عوِّض القيم في المعادلات الأصلية.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <h3 className="check-title">
            <CheckSquare size={22} aria-hidden="true" />
            تحقق من فهمك
          </h3>
          <div className="check-grid">
            <Challenge data={c5a} compact />
            <Challenge data={c5b} compact />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
