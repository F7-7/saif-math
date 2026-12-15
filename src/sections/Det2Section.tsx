import { BookMarked, CheckSquare } from 'lucide-react';
import { Challenge } from '../components/Challenge';
import { StepByStep } from '../components/StepByStep';
import { Tex } from '../components/Tex';
import { Concept, Reveal, SectionHead } from '../components/ui';
import { Det2Viz } from '../components/viz/Det2Viz';
import { CHECK_1A, EXAMPLE_1A, EXAMPLE_1B, KEY_CONCEPT_2X2 } from '../content/book';
import { detChallenge } from '../content/factory';
import { det2Steps, vmatrix } from '../math/engine';
import { toMatrix } from '../math/rational';

const ex1a = det2Steps(toMatrix(EXAMPLE_1A));
const ex1b = det2Steps(toMatrix(EXAMPLE_1B));

const c1a = detChallenge('check-1a', CHECK_1A, { source: 'تحقق من فهمك 1A — ص 83' });

export function Det2Section() {
  return (
    <section className="section alt" id="det2" aria-labelledby="det2-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="01"
          pages="83"
          title={<span id="det2-title">محدِّدة الدرجة الثانية</span>}
          en="Second-order determinant"
          lead={
            <>
              المحدِّدة <strong>رقم واحد</strong> نحسبه من مصفوفة مربعة، ونكتبها بين خطين: <Tex>{'|A|'}</Tex>.
            </>
          }
        />

        <div className="grid-2">
          <Reveal className="stack">
            <Concept title="الفكرة في سطر">
              <dl>
                <div>
                  <dt>بالكلام</dt>
                  <dd>
                    اضرب <span className="chip-plus">القطر الرئيس</span>، ثم اطرح منه ضرب <span className="chip-minus">القطر الآخر</span>.
                  </dd>
                </div>
                <div>
                  <dt>بالرموز</dt>
                  <dd>
                    <Tex block>
                      {
                        '\\begin{vmatrix} \\color{#0891b2}{a} & \\color{#7c3aed}{b} \\\\ \\color{#7c3aed}{c} & \\color{#0891b2}{d}\\end{vmatrix} = \\color{#0891b2}{ad} - \\color{#7c3aed}{cb}'
                      }
                    </Tex>
                  </dd>
                </div>
                <div>
                  <dt>مثال</dt>
                  <dd>
                    <Tex block>{`${vmatrix(toMatrix(KEY_CONCEPT_2X2))} = 4(6) - (-3)(5) = 39`}</Tex>
                  </dd>
                </div>
              </dl>
            </Concept>
            <div className="note">
              <BookMarked size={18} aria-hidden="true" />
              <p>
                <strong>القطر الرئيس</strong> يبدأ من أعلى اليسار وينزل إلى أسفل اليمين.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <Det2Viz initial={KEY_CONCEPT_2X2} />
          </Reveal>
        </div>

        <Reveal>
          <div className="panel">
            <div className="example-head">
              <h3>
                <span className="tag book">مثال 1 — ص 83</span>
                محدِّدة الدرجة الثانية
              </h3>
            </div>
            <p className="example-prompt">أوجد قيمة كل محدِّدة فيما يأتي:</p>
            <div className="grid-2">
              <div>
                <h4 style={{ marginBottom: '0.5rem' }}>
                  (a) <Tex>{vmatrix(toMatrix(EXAMPLE_1A))}</Tex>
                </h4>
                <div className="stack">
                  <Det2Viz initial={EXAMPLE_1A} fixed />
                  <details className="more">
                    <summary>الخطوات مكتوبة</summary>
                    <StepByStep
                      steps={ex1a.steps}
                      result={
                        <span className="result-pill">
                          القيمة = <Tex>{ex1a.value.toTex()}</Tex>
                        </span>
                      }
                    />
                  </details>
                </div>
              </div>
              <div>
                <h4 style={{ marginBottom: '0.5rem' }}>
                  (b) <Tex>{vmatrix(toMatrix(EXAMPLE_1B))}</Tex>
                </h4>
                <div className="stack">
                  <Det2Viz initial={EXAMPLE_1B} fixed />
                  <details className="more">
                    <summary>الخطوات مكتوبة</summary>
                    <StepByStep
                      steps={ex1b.steps}
                      result={
                        <span className="result-pill">
                          القيمة = <Tex>{ex1b.value.toTex()}</Tex>
                        </span>
                      }
                    />
                  </details>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <h3 className="check-title">
            <CheckSquare size={22} aria-hidden="true" />
            جرّب بنفسك
          </h3>
          <Challenge data={c1a} />
        </Reveal>
      </div>
    </section>
  );
}
