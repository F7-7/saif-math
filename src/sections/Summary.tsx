import { AlertTriangle, ArrowLeft, BookOpen, Calculator, FlaskConical, ListChecks } from 'lucide-react';
import { CALC_URL } from '../tutor/local';
import { RichText } from '../components/RichText';
import { Tex } from '../components/Tex';
import { Reveal, SectionHead } from '../components/ui';
import { LESSON } from '../content/book';

const FORMULAS: { title: string; tex: string; note: string }[] = [
  {
    title: 'محدِّدة الدرجة الثانية',
    tex: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - cb',
    note: 'حاصل ضرب القطر الرئيس ناقص حاصل ضرب القطر الآخر.',
  },
  {
    title: 'محدِّدة الدرجة الثالثة (قاعدة الأقطار)',
    tex: '\\begin{aligned} |A| &= (aei + bfg + cdh) \\\\ &\\quad - (gec + hfa + idb) \\end{aligned}',
    note: 'أعد كتابة العمودين الأول والثاني، ثم اجمع نواتج الأقطار النازلة واطرح منها نواتج الأقطار الصاعدة.',
  },
  {
    title: 'محدِّدة الدرجة الثالثة (المحدِّدات الصغرى)',
    tex: '|A| = a\\begin{vmatrix} e & f \\\\ h & i \\end{vmatrix} - b\\begin{vmatrix} d & f \\\\ g & i \\end{vmatrix} + c\\begin{vmatrix} d & e \\\\ g & h \\end{vmatrix}',
    note: 'انتبه لتبادل الإشارات: + ثم − ثم +.',
  },
  {
    title: 'مساحة المثلث',
    tex: 'A = \\frac{1}{2}\\left|\\,\\begin{vmatrix} a & b & 1 \\\\ c & d & 1 \\\\ e & f & 1 \\end{vmatrix}\\,\\right|',
    note: 'الرؤوس $(a, b)$ و $(c, d)$ و $(e, f)$؛ نأخذ القيمة المطلقة لأن المساحة لا تكون سالبة.',
  },
  {
    title: 'قاعدة كرامر — متغيران',
    tex: 'x = \\frac{\\begin{vmatrix} m & b \\\\ n & g \\end{vmatrix}}{|C|},\\quad y = \\frac{\\begin{vmatrix} a & m \\\\ f & n \\end{vmatrix}}{|C|},\\quad |C| \\neq 0',
    note: 'للنظام $ax + by = m$ و $fx + gy = n$ (بترميز الكتاب)، حيث $C$ مصفوفة المعاملات.',
  },
  {
    title: 'قاعدة كرامر — ثلاثة متغيرات',
    tex: 'x = \\frac{|C_x|}{|C|},\\quad y = \\frac{|C_y|}{|C|},\\quad z = \\frac{|C_z|}{|C|}',
    note: '$C_x$ هي $C$ بعد استبدال عمود معاملات $x$ بعمود الثوابت، وهكذا لـ $y$ و $z$.',
  },
];

const MISTAKES = [
  'طرح القطر الرئيس من القطر الآخر بدل العكس (الترتيب: الرئيس − الآخر).',
  'نسيان الإشارة السالبة عند ضرب عددين سالبين أو عند طرح ناتج سالب: $5(9) - 8(-4) = 45 + 32$.',
  'نسيان إعادة كتابة العمودين الأول والثاني قبل رسم الأقطار في محدِّدة الدرجة الثالثة.',
  'نسيان القيمة المطلقة أو العامل $\\tfrac12$ في قانون مساحة المثلث.',
  'استخدام قاعدة كرامر عندما $|C| = 0$؛ القاعدة لا تنطبق لأن القسمة على صفر غير ممكنة.',
  'استبدال الصف بدل العمود عند تكوين $C_x$ أو $C_y$.',
];

export function Summary() {
  return (
    <section className="section" id="summary" aria-labelledby="summary-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="07"
          title={<span id="summary-title">الملخص السريع</span>}
          en="Cheat sheet"
          lead="كل قوانين الدرس في مكان واحد، مع الأخطاء التي يقع فيها كثير من الطلاب. راجعها قبل الاختبار."
        />

        <div className="formula-grid">
          {FORMULAS.map((f, i) => (
            <Reveal key={f.title} delay={Math.min(i, 3) * 0.06} className="panel formula-card">
              <h4>{f.title}</h4>
              <Tex block>{f.tex}</Tex>
              <div className="muted rich">
                <RichText text={f.note} />
              </div>
            </Reveal>
          ))}
        </div>

        <div className="grid-2">
          <Reveal className="panel">
            <h3 className="panel-title">
              <AlertTriangle size={20} aria-hidden="true" /> أخطاء شائعة احذرها
            </h3>
            <ul className="list">
              {MISTAKES.map((m) => (
                <li key={m} className="rich">
                  <RichText text={m} />
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="panel" delay={0.08}>
            <h3 className="panel-title">
              <ArrowLeft size={20} aria-hidden="true" /> ماذا بعد؟
            </h3>
            <ul className="list">
              <li>حلّ بقية تمارين الكتاب (ص 88–89) ثم تحقّق من إجاباتك في المختبر.</li>
              <li>جرّب مصفوفة محدِّدتها صفر في المختبر، ولاحظ لماذا لا تعمل قاعدة كرامر.</li>
              <li>اسأل أ. سلطان عن أي خطوة لم تتضح لك.</li>
            </ul>
            <div className="btn-row" style={{ marginTop: '1rem' }}>
              <a className="btn btn-primary" href="#practice">
                <ListChecks size={18} aria-hidden="true" /> التحديات
              </a>
              <a className="btn btn-soft" href="#lab">
                <FlaskConical size={18} aria-hidden="true" /> المختبر
              </a>
              <a className="btn btn-soft" href={CALC_URL}>
                <Calculator size={18} aria-hidden="true" /> الحاسبة السريعة
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="stack">
          <p>
            <strong>{LESSON.titleAr}</strong>
            <br />
            <bdi dir="ltr" lang="en">
              {LESSON.titleEn}
            </bdi>
          </p>
          <p>
            إعداد الطالب: <strong>{LESSON.student}</strong> · {LESSON.subject} · {LESSON.grade}
          </p>
          <p>
            <BookOpen size={16} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> المحتوى والأمثلة مأخوذة من كتاب الرياضيات، الدرس{' '}
            <bdi dir="ltr">{LESSON.number}</bdi>، الصفحات <bdi dir="ltr">{LESSON.pages}</bdi>. الأسئلة الموسومة «إثرائي» إضافية وليست من الكتاب.
          </p>
        </div>
        <div className="stack">
          <p>جميع الحسابات في الموقع تتم بمحرّك رياضي دقيق يعمل على الكسور مباشرة، وليس بالذكاء الاصطناعي.</p>
          <p>
            <a href={CALC_URL} style={{ color: '#93c5fd' }}>
              الحاسبة السريعة
            </a>
            {' · '}
            <a href="#welcome" style={{ color: '#93c5fd' }}>
              العودة إلى البداية ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
