import { CheckSquare, Info, PawPrint } from 'lucide-react';
import { Challenge } from '../components/Challenge';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { Concept, Reveal, SectionHead } from '../components/ui';
import { TrianglePlane } from '../components/viz/TrianglePlane';
import { CHECK_3, EXAMPLE_3 } from '../content/book';
import { triangleChallenge } from '../content/factory';
import { triangleArea } from '../math/engine';
import { R, Rational } from '../math/rational';

const P = EXAMPLE_3.map(([x, y]) => [R(x), R(y)] as [Rational, Rational]);
const ex3 = triangleArea(P[0], P[1], P[2]);
const unit = R(CHECK_3.unitKm);

const c3 = triangleChallenge('check-3', CHECK_3.points, {
  source: 'تحقق من فهمك 3 — ص 86',
  prompt:
    'خرائط: يقف خالد وسعد ورضوان عند ثلاث نقاط مختلفة على خريطة المدينة التي يسكنونها، فإذا كانت إحداثيات هذه النقاط هي: (11, 9), (6, 4), (3, 15)، بحيث تمثّل كل وحدة على الخريطة 0.5 km، فما مساحة المنطقة المثلثة التي يقفون عند رؤوسها؟',
  unit: 'km²',
  scale: unit.mul(unit),
  scaleNote: 'كل وحدة طول تساوي 0.5 km، إذن كل وحدة مربعة تساوي $0.5 \\times 0.5 = 0.25\\ \\text{km}^2$.',
});

export function TriangleSection() {
  return (
    <section className="section alt" id="area" aria-labelledby="area-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="04"
          pages="85–86"
          title={<span id="area-title">مساحة المثلث بالمحدِّدات</span>}
          en="Area of a triangle"
          lead="تُستعمل المحدِّدات أيضًا لإيجاد مساحة المثلث: إذا كانت إحداثيات رؤوسه معلومة، تكفي محدِّدة واحدة."
        />

        <Reveal className="grid-2">
          <Concept title="مساحة المثلث">
            <dl>
              <div>
                <dt>التعبير اللفظي</dt>
                <dd>
                  مساحة المثلث الذي إحداثيات رؤوسه <Tex>{'(a, b),\\ (c, d),\\ (e, f)'}</Tex> هي القيمة المطلقة للمقدار <Tex>{'A'}</Tex>، حيث:
                </dd>
              </div>
              <div>
                <dd>
                  <Tex block>{'A = \\frac{1}{2}\\begin{vmatrix} a & b & 1 \\\\ c & d & 1 \\\\ e & f & 1 \\end{vmatrix}'}</Tex>
                </dd>
              </div>
              <div>
                <dt>مثال (الشكل في الكتاب)</dt>
                <dd>
                  مساحة المثلث الذي رؤوسه <Tex>{'(-4, 3),\\ (3, 1),\\ (-2, -2)'}</Tex> هي:
                  <Tex block>{'A = \\frac{1}{2}\\begin{vmatrix} -4 & 3 & 1 \\\\ 3 & 1 & 1 \\\\ -2 & -2 & 1 \\end{vmatrix}'}</Tex>
                </dd>
              </div>
            </dl>
          </Concept>
          <div className="stack">
            <div className="note">
              <Info size={18} aria-hidden="true" />
              <p>
                <strong>صيغة المساحة:</strong> لاحظ أنه يجب أن تستعمل القيمة المطلقة للمقدار <bdi>A</bdi> حتى تضمن أن المساحة غير سالبة.
              </p>
            </div>
            <div className="note">
              <Info size={18} aria-hidden="true" />
              <p>
                <strong>مساحة المثلث:</strong> لا تختلف قيمة مساحة المثلث باختلاف ترتيب الرؤوس في المحدِّدة، أو بتبديل الصفوف فيها.
              </p>
            </div>
            <div className="note life">
              <PawPrint size={18} aria-hidden="true" />
              <p>
                <strong>الربط مع الحياة:</strong> يعيش النمر في أقاليم قد تصل مساحتها إلى <bdi>100 km²</bdi>، ويحرس النمر إقليمه الذي يعيش فيه ويعرفه
                بتتبع أثره وأماكن روثه.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <h3 className="sub-title" style={{ marginBottom: '1rem' }}>
            جرّب: حرّك رؤوس المثلث وراقب المحدِّدة
            <span className="tag extra">تجربة تفاعلية</span>
          </h3>
          <TrianglePlane />
        </Reveal>

        <Reveal>
          <div className="panel">
            <div className="example-head">
              <h3>
                <span className="tag book">مثال 3 من واقع الحياة — ص 85</span>
                حساب مساحة المثلث باستعمال المحدِّدات
              </h3>
            </div>
            <p className="example-prompt">
              <strong>عالم الحيوان:</strong> عُد إلى فقرة «لماذا؟» بداية الدرس. إذا كانت إحداثيات رؤوس الإقليم الذي يعيش فيه النمر هي{' '}
              <Tex>{'(0, 0),\\ (4, 12),\\ (-2, 8)'}</Tex> بالكيلومترات، فاستعمل المحدِّدات لإيجاد مساحة الإقليم.
            </p>
            <StepByStep
              steps={ex3.steps}
              result={
                <span className="result-pill">
                  مساحة الإقليم الذي يعيش فيه النمر = <bdi>{ex3.area.toString()} km²</bdi>
                </span>
              }
            />
          </div>
        </Reveal>

        <Reveal>
          <h3 className="check-title">
            <CheckSquare size={22} aria-hidden="true" />
            تحقق من فهمك
          </h3>
          <Challenge data={c3} />
        </Reveal>
      </div>
    </section>
  );
}
