import { CheckSquare, Info } from 'lucide-react';
import { Challenge } from '../components/Challenge';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { Concept, Reveal, SectionHead } from '../components/ui';
import { CramerViz } from '../components/viz/CramerViz';
import { CHECK_4A, EXAMPLE_4, EXAMPLE_5 } from '../content/book';
import { solveSystem, systemChallenge, sysTex } from '../content/factory';

const ex4 = solveSystem(EXAMPLE_4);
const ex5 = solveSystem(EXAMPLE_5);
const c4a = systemChallenge('check-4a', CHECK_4A, { source: 'تحقق من فهمك 4A — ص 87' });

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
              طريقة لحل المعادلات <strong>بالمحدِّدات فقط</strong>. نكتب أرقام x و y في مصفوفة اسمها <strong>مصفوفة المعاملات</strong> <bdi>C</bdi>.
            </>
          }
        />

        <Reveal className="grid-2">
          <div className="stack">
            <div className="panel">
              <p className="panel-title">متى نستعملها؟</p>
              <p style={{ color: 'var(--ink-2)' }}>
                احسب <Tex>{'|C|'}</Tex> أولًا. إذا <strong>لم تكن صفرًا</strong> فللنظام حل واحد، ونستعمل كرامر. وإذا كانت <strong>صفرًا</strong> فلا نستطيع، لأننا
                سنقسم عليها.
              </p>
            </div>
            <Concept title="القاعدة (معادلتان)">
              <p style={{ color: 'var(--ink-2)' }}>للنظام:</p>
              <Tex block>{'\\begin{aligned} ax + by &= m \\\\ fx + gy &= n \\end{aligned} \\qquad C = \\begin{bmatrix} a & b \\\\ f & g \\end{bmatrix}'}</Tex>
              <p style={{ color: 'var(--ink-2)' }}>الحل:</p>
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
          <h3 className="check-title">
            <CheckSquare size={22} aria-hidden="true" />
            جرّب بنفسك
          </h3>
          <Challenge data={c4a} />
        </Reveal>

        <Reveal>
          <Concept title="نفس الفكرة مع 3 معادلات">
            <p style={{ color: 'var(--ink-2)' }}>
              ضع عمود الثوابت مكان عمود المتغير الذي تريده، احسب المحدِّدة، ثم اقسم على <Tex>{'|C|'}</Tex>:
            </p>
            <Tex block>{'x = \\frac{|C_x|}{|C|},\\quad y = \\frac{|C_y|}{|C|},\\quad z = \\frac{|C_z|}{|C|}'}</Tex>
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
      </div>
    </section>
  );
}
