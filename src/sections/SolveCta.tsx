import { ArrowLeft, Footprints } from 'lucide-react';
import { Reveal, SectionHead } from '../components/ui';
import { CALC_URL } from '../tutor/local';

const KINDS = ['محدِّدة 2×2', 'محدِّدة 3×3', 'مساحة مثلث', 'معادلتان', '3 معادلات'];

/** Points to the solver page: any question from the lesson, solved step by step. */
export function SolveCta() {
  return (
    <section className="section lab" id="solve" aria-labelledby="solve-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="06"
          title={<span id="solve-title">حلّ سؤالك</span>}
          en="Solve any question"
          lead="عندك سؤال من الكتاب أو الواجب؟ اكتبه في صفحة الحل كما هو، وامش في حله خطوة خطوة."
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
