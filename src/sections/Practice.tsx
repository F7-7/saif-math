import { CheckCircle2, Footprints, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { Challenge, type ChallengeData } from '../components/Challenge';
import { CALC_URL } from '../tutor/local';
import { Reveal, SectionHead } from '../components/ui';
import { EX_22, EX_27, EX_DET, EX_SYS } from '../content/book';
import { detChallenge, solveSystem, sysTex, systemChallenge, triangleChallenge } from '../content/factory';

const CHALLENGES: ChallengeData[] = [
  {
    id: 'mcq-formula',
    kind: 'mcq',
    level: 'easy',
    extra: true,
    prompt: 'أيّ مما يأتي يساوي قيمة المحدِّدة؟',
    tex: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}',
    options: [{ text: '', tex: 'ab - cd' }, { text: '', tex: 'ad - cb' }, { text: '', tex: 'ad + cb' }, { text: '', tex: 'ac - bd' }],
    correct: 1,
    explain: 'حاصل ضرب عنصري القطر الرئيس (a و d) مطروحًا منه حاصل ضرب عنصري القطر الآخر (c و b).',
    hints: ['القطر الرئيس يبدأ من الزاوية اليسرى العليا.'],
  },
  detChallenge('ex-1', EX_DET[1], { source: 'تأكد — تمرين 1 (ص 88)', level: 'easy' }),
  systemChallenge('ex-12', EX_SYS[12], { source: 'تأكد — تمرين 12 (ص 88)', level: 'mid' }),
  triangleChallenge('ex-22', EX_22, {
    source: 'تدرب — تمرين 22 (ص 89)',
    level: 'mid',
    prompt:
      'علم الآثار: وجد عالم آثار عظام حوت عند الإحداثيات (5, 9), (4, 7), (0, 3) على الخريطة. فإذا كانت الإحداثيات بالأمتار، فجد مساحة المثلث الذي رؤوسه تلك النقاط.',
    unit: 'm²',
  }),
  {
    ...systemChallenge('ex-27', EX_27, {
      source: 'تدرب — تمرين 27 (ص 89)',
      level: 'hard',
      prompt:
        'رحلة مدرسية: نظمت مدرسة ثانوية رحلة إلى المدينة المنورة التي تبعد 615 km عن المدرسة. فإذا كان معدل سرعة الحافلة على الطريق السريع 105 km/h، ومعدل سرعتها داخل المدن 45 km/h، وكان زمن سير الحافلة 7 ساعات، فاستعمل قاعدة كرامر لإيجاد عدد ساعات سيرها على الطريق السريع (x)، وعدد ساعات سيرها داخل المدن (y).',
    }),
    tex: undefined,
    fields: [
      { label: 'x: ساعات الطريق السريع', answer: solveSystem(EX_27).solution![0] },
      { label: 'y: ساعات داخل المدن', answer: solveSystem(EX_27).solution![1] },
    ],
    hints: [
      'مجموع الساعات: $x + y = 7$.',
      'المسافة = السرعة × الزمن، إذن $105x + 45y = 615$.',
      'الآن طبّق قاعدة كرامر على هذا النظام.',
    ],
    solution: () => {
      const r = solveSystem(EX_27);
      return {
        steps: [
          {
            title: 'نكوّن نظام المعادلات من المسألة',
            why: 'الزمن الكلي 7 ساعات، والمسافة الكلية 615 km هي مجموع (السرعة × الزمن) على الطريقين.',
            tex: sysTex(EX_27),
          },
          ...r.steps,
        ],
        checks: r.checks,
      };
    },
  },
];

export function Practice() {
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const list = CHALLENGES;
  const pct = solved.size / CHALLENGES.length;

  return (
    <section className="section alt" id="practice" aria-labelledby="practice-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="05"
          pages="88–89"
          title={<span id="practice-title">خمسة أسئلة للتأكد</span>}
          en="Challenges"
          lead="أسئلة قصيرة من الأسهل إلى الأصعب. إذا علقت، اضغط «تلميح» قبل أن ترى الحل."
        />

        <Reveal className="deck">
          <div className="deck-top">
            <div className="scoreboard" aria-live="polite">
              <ListChecks size={22} aria-hidden="true" style={{ color: 'var(--blue-600)' }} />
              <span>
                المحلول <span className="big">{solved.size}</span> من <bdi>{CHALLENGES.length}</bdi>
              </span>
            </div>
          </div>
          <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={CHALLENGES.length} aria-valuenow={solved.size} aria-label="نسبة الإنجاز">
            <span style={{ transform: `scaleX(${pct})` }} />
          </div>
          {pct === 1 && (
            <div className="feedback ok">
              <CheckCircle2 size={20} aria-hidden="true" />
              <div>
                <strong>أحسنت، حللت الأسئلة كلها.</strong> راجع الملخص قبل الاختبار.
              </div>
            </div>
          )}

          <div className="deck-list">
            {list.map((c) => (
              <div key={c.id} className={c.kind === 'numeric' && c.fields.length > 2 ? 'span-2' : undefined}>
                <Challenge
                  data={c}
                  onResult={(id, ok) => {
                    if (ok) setSolved((s) => new Set(s).add(id));
                  }}
                />
              </div>
            ))}
          </div>

          <a className="quick-link" href={CALC_URL}>
            <Footprints size={18} aria-hidden="true" />
            عندك تمرين ثاني من الكتاب؟ اكتبه في صفحة «حلّ سؤالك»
          </a>
        </Reveal>
      </div>
    </section>
  );
}
