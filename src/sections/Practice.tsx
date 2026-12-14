import { CheckCircle2, Info, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { Challenge, type ChallengeData, type Level } from '../components/Challenge';
import { Reveal, SectionHead } from '../components/ui';
import { EX_22, EX_27, EX_30, EX_DET, EX_SYS } from '../content/book';
import { detChallenge, solveSystem, sysTex, systemChallenge, triangleChallenge } from '../content/factory';
import { R } from '../math/rational';

const q30 = solveSystem(EX_30);
const [s30, m30, l30] = q30.solution!;
const cost30b = R('1.25')
  .mul(s30.sub(R(140)))
  .add(R('1.75').mul(m30.add(R(125))))
  .add(R('2.25').mul(l30.add(R(35))));

const Q30_TEXT =
  'صناعة: ينتج مصنع 3 أحجام من علب الطلاء الفارغة: حجم صغير بتكلفة 1.15 ريال للعلبة، وحجم متوسط بتكلفة 1.75 ريال للعلبة، وحجم كبير بتكلفة 2.25 ريال للعلبة. وفي أحد الأيام أنتج من علب الحجم الصغير ضعف ما أنتجه من علب الحجم المتوسط، وكان مجموع ما أنتجه في ذلك اليوم 1385 علبة من جميع الأحجام، بتكلفة إجمالية قدرها 2238.75 ريالًا.';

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
  detChallenge('ex-3', EX_DET[3], { source: 'تأكد — تمرين 3 (ص 88)', level: 'easy' }),
  {
    ...detChallenge('ex-4', EX_DET[4], { source: 'تأكد — تمرين 4 (ص 88)', level: 'mid' }),
    explain: 'المحدِّدة صفر لأن الصف الأول يساوي (−2) × الصف الثاني: الصفان متناسبان.',
  },
  {
    id: 'mcq-column',
    kind: 'mcq',
    level: 'mid',
    extra: true,
    prompt: 'في نظام من معادلتين بالمتغيرين x و y، لحساب محدِّدة البسط الخاصة بالمتغير y نستبدل بعمود الثوابت:',
    options: [{ text: 'العمود الأول (معاملات x)' }, { text: 'العمود الثاني (معاملات y)' }, { text: 'الصف الأول' }, { text: 'لا نستبدل شيئًا، نستعمل |C| نفسها' }],
    correct: 1,
    explain: 'لكل متغير عموده: نضع الثوابت مكان عمود معاملات المتغير الذي نبحث عنه، أي العمود الثاني لـ y.',
    hints: ['تذكّر حركة العمود البرتقالي في رسم قاعدة كرامر.'],
  },
  detChallenge('ex-6', EX_DET[6], { source: 'تأكد — تمرين 6 (ص 88)', level: 'mid' }),
  systemChallenge('ex-12', EX_SYS[12], { source: 'تأكد — تمرين 12 (ص 88)', level: 'mid' }),
  triangleChallenge('ex-22', EX_22, {
    source: 'تدرب — تمرين 22 (ص 89)',
    level: 'mid',
    prompt:
      'علم الآثار: وجد عالم آثار عظام حوت عند الإحداثيات (5, 9), (4, 7), (0, 3) على الخريطة. فإذا كانت الإحداثيات بالأمتار، فجد مساحة المثلث الذي رؤوسه تلك النقاط.',
    unit: 'm²',
  }),
  {
    id: 'mcq-zero',
    kind: 'mcq',
    level: 'mid',
    extra: true,
    prompt: 'حسبتَ محدِّدة مصفوفة المعاملات لنظام معادلات فوجدت أن |C| = 0. ماذا تستنتج؟',
    options: [
      { text: 'للنظام حل وحيد هو x = 0 و y = 0' },
      { text: 'لا يمكن استعمال قاعدة كرامر؛ لأن النظام ليس له حل وحيد' },
      { text: 'نقسم على 1 بدلًا من |C|' },
      { text: 'المعادلات كلها خاطئة' },
    ],
    correct: 1,
    explain: 'القسمة على صفر غير معرّفة، والكتاب ينص: إذا كانت المحدِّدة صفرًا فإما عدد لانهائي من الحلول أو لا حل.',
    hints: ['ماذا يحدث عندما نقسم على صفر؟'],
  },
  systemChallenge('ex-14', EX_SYS[14], { source: 'تأكد — تمرين 14 (ص 89)', level: 'hard' }),
  {
    id: 'mcq-abs',
    kind: 'mcq',
    level: 'hard',
    extra: true,
    prompt: 'لماذا نأخذ القيمة المطلقة في قانون مساحة المثلث بالمحدِّدات؟',
    options: [
      { text: 'لأن المحدِّدة قد تكون سالبة بحسب ترتيب الرؤوس، والمساحة لا تكون سالبة' },
      { text: 'لأن المحدِّدة دائمًا سالبة' },
      { text: 'لتصغير الناتج إلى النصف' },
      { text: 'لا حاجة لها، هي للزينة فقط' },
    ],
    correct: 0,
    explain: 'تبديل رأسين يعكس إشارة المحدِّدة دون أن يغيّر المثلث، فالقيمة المطلقة تجعل المساحة موجبة دائمًا.',
    hints: ['جرّب في المستوى الإحداثي التفاعلي أن تبدّل ترتيب رأسين.'],
  },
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
  {
    ...systemChallenge('ex-30a', EX_30, {
      source: 'تدرب — تمرين 30 (a) (ص 89)',
      level: 'hard',
      prompt: `${Q30_TEXT} (a) استعمل قاعدة كرامر لإيجاد عدد العلب التي أنتجها المصنع من كل حجم في ذلك اليوم.`,
    }),
    tex: undefined,
    fields: [
      { label: 's: الصغير', answer: s30 },
      { label: 'm: المتوسط', answer: m30 },
      { label: 'l: الكبير', answer: l30 },
    ],
    hints: [
      'الصغير ضعف المتوسط: $s = 2m$، أي $s - 2m = 0$.',
      'عدد العلب: $s + m + l = 1385$، والتكلفة: $1.15s + 1.75m + 2.25l = 2238.75$.',
      'طبّق قاعدة كرامر على النظام الثلاثي (يقبل المحرك الكسور العشرية بدقة تامة).',
    ],
    solution: () => ({
      steps: [
        {
          title: 'نكوّن نظام المعادلات',
          why: 'لدينا ثلاثة مجاهيل وثلاث معلومات: العلاقة بين الحجمين، والعدد الكلي، والتكلفة الكلية.',
          tex: sysTex(EX_30),
        },
        ...q30.steps,
      ],
      checks: q30.checks,
    }),
  },
  {
    id: 'ex-30b',
    kind: 'numeric',
    level: 'hard',
    source: 'تدرب — تمرين 30 (b) (ص 89)',
    prompt:
      '(b) إذا زادت تكلفة إنتاج علب الحجم الصغير فقط في اليوم التالي لتصبح 1.25 ريال بعد زيادة قليلة في الحجم، فأوجد تكلفة الإنتاج في اليوم التالي إذا كان إنتاج المصنع مقارنة باليوم السابق أقل بـ 140 علبة من الحجم الصغير، وأكثر بـ 125 علبة من الحجم المتوسط، وأكثر بـ 35 علبة من الحجم الكبير.',
    fields: [{ label: 'التكلفة', answer: cost30b }],
    unit: 'ريال',
    hints: ['استعمل أعداد الفقرة (a): 650 صغير، 325 متوسط، 410 كبير.', 'إنتاج اليوم التالي: 510 صغير، 450 متوسط، 445 كبير.'],
    solution: () => ({
      steps: [
        {
          title: 'إنتاج اليوم التالي',
          why: 'نعدّل أعداد الفقرة (a) بحسب المعطيات.',
          tex: `s = ${s30.toTex()} - 140 = ${s30.sub(R(140)).toTex()},\\quad m = ${m30.toTex()} + 125 = ${m30.add(R(125)).toTex()},\\quad l = ${l30.toTex()} + 35 = ${l30.add(R(35)).toTex()}`,
        },
        {
          title: 'التكلفة الجديدة',
          why: 'تكلفة الصغير أصبحت 1.25 ريال، وبقية التكاليف كما هي.',
          tex: `1.25(${s30.sub(R(140)).toTex()}) + 1.75(${m30.add(R(125)).toTex()}) + 2.25(${l30.add(R(35)).toTex()}) = ${cost30b.toExactDecimal()}`,
        },
      ],
    }),
  },
];

const FILTERS: { key: Level | 'all'; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'easy', label: 'أساسي' },
  { key: 'mid', label: 'متوسط' },
  { key: 'hard', label: 'تحدٍّ' },
];

export function Practice() {
  const [filter, setFilter] = useState<Level | 'all'>('all');
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const list = CHALLENGES.filter((c) => filter === 'all' || c.level === filter);
  const pct = solved.size / CHALLENGES.length;

  return (
    <section className="section alt" id="practice" aria-labelledby="practice-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="05"
          pages="88–89"
          title={<span id="practice-title">تحديات: تأكد، وتدرب وحل المسائل</span>}
          en="Challenges"
          lead="تمارين من الكتاب مرتّبة من الأسهل إلى الأصعب، مع تغذية راجعة فورية وتلميحات قبل الحل. الأسئلة المعلَّمة «إثرائي» إضافية لتثبيت الفهم."
        />

        <Reveal className="deck">
          <div className="deck-top">
            <div className="seg" role="group" aria-label="تصفية حسب المستوى">
              {FILTERS.map((f) => (
                <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
                  {f.label}
                </button>
              ))}
            </div>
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
                <strong>اكتملت جميع التحديات.</strong> راجع الملخص قبل الاختبار.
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

          <div className="note">
            <Info size={18} aria-hidden="true" />
            <p>
              <strong>بقية تمارين الصفحتين:</strong> يمكنك حل أي تمرين آخر (مثل 2، 5، 7–10، 13، 15–21، 23–26، 28) في{' '}
              <a href="#lab">المختبر التفاعلي</a> ومقارنة خطواتك بخطوات الحل. التمرين 11 يحتاج قراءة إحداثيات مثلث برمودا من خريطة الكتاب: أدخلها في أداة
              مساحة المثلث، ثم اضرب المساحة في <bdi>175²</bdi> لتحصل على المساحة الحقيقية بالميل المربع. وفي التمرين 29 تعطي الأعداد المطبوعة في الكتاب حلًّا كسريًا.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
