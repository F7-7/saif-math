import { ArrowLeft, Footprints } from 'lucide-react';
import { Reveal, SectionHead } from '../components/ui';
import { CALC_URL } from '../tutor/local';

const KINDS = ['محدِّدة الدرجة الثانية', 'محدِّدة الدرجة الثالثة', 'قاعدة كرامر', 'مساحة المثلث'];

/** Points to the solver page: any question from the lesson, solved step by step. */
export function SolveCta() {
  return (
    <section className="section lab" id="solve" aria-labelledby="solve-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="06"
          title={<span id="solve-title">حلّ سؤالك</span>}
          en="Solve any question"
          lead="اختر نوع السؤال، واكتب الأرقام في الخانات، ويظهر الجواب فورًا، والخطوات بزر."
        />
        <Reveal className="solve-card">
          <ul className="solve-kinds" aria-label="أنواع الأسئلة">
            {KINDS.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
          <a className="btn btn-primary btn-lg solve-go" href={CALC_URL}>
            <Footprints size={20} aria-hidden="true" />
            افتح صفحة الحل
            <ArrowLeft size={18} aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
