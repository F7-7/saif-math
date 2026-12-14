import { AlertTriangle, ArrowLeft, BookOpen, Footprints, ListChecks } from 'lucide-react';
import { CALC_URL } from '../tutor/local';
import { RichText } from '../components/RichText';
import { Tex } from '../components/Tex';
import { Reveal, SectionHead } from '../components/ui';
import { LESSON } from '../content/book';

const FORMULAS: { title: string; tex: string; note: string }[] = [
  {
    title: 'محدِّدة 2×2',
    tex: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - cb',
    note: 'القطر الرئيس ناقص القطر الآخر.',
  },
  {
    title: 'محدِّدة 3×3 (قاعدة الأقطار)',
    tex: '\\begin{aligned} |A| &= (aei + bfg + cdh) \\\\ &\\quad - (gec + hfa + idb) \\end{aligned}',
    note: 'انسخ أول عمودين، ثم: الأقطار النازلة ناقص الأقطار الصاعدة.',
  },
  {
    title: 'مساحة المثلث',
    tex: 'A = \\frac{1}{2}\\left|\\,\\begin{vmatrix} a & b & 1 \\\\ c & d & 1 \\\\ e & f & 1 \\end{vmatrix}\\,\\right|',
    note: 'كل رأس في صف، ثم نصف المحدِّدة بدون إشارة.',
  },
  {
    title: 'قاعدة كرامر',
    tex: 'x = \\frac{|C_x|}{|C|},\\quad y = \\frac{|C_y|}{|C|},\\quad |C| \\neq 0',
    note: 'ضع الثوابت مكان عمود المتغير، ثم اقسم على $|C|$.',
  },
];

const MISTAKES = [
  'الترتيب: القطر الرئيس ناقص الآخر، وليس العكس.',
  'الإشارات: ناقص في سالب يصير موجبًا: $5(9) - 8(-4) = 45 + 32$.',
  'نسيان النصف أو نسيان حذف الإشارة السالبة في مساحة المثلث.',
  'استعمال كرامر و $|C| = 0$، والقسمة على صفر غير ممكنة.',
];

export function Summary() {
  return (
    <section className="section" id="summary" aria-labelledby="summary-title">
      <div className="wrap stack-lg">
        <SectionHead
          index="07"
          title={<span id="summary-title">الخلاصة</span>}
          en="Cheat sheet"
          lead="أربعة قوانين وأربعة أخطاء تنتبه لها. هذا كل الدرس."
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
              <AlertTriangle size={20} aria-hidden="true" /> انتبه لهذه الأخطاء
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
              <ArrowLeft size={20} aria-hidden="true" /> وبعدها؟
            </h3>
            <p className="muted">جرّب الأسئلة الخمسة، أو اكتب أي سؤال من الكتاب في صفحة الحل، واسأل أ. سلطان عن أي خطوة لم تتضح لك.</p>
            <div className="btn-row" style={{ marginTop: '1rem' }}>
              <a className="btn btn-primary" href={CALC_URL}>
                <Footprints size={18} aria-hidden="true" /> حلّ سؤالك
              </a>
              <a className="btn btn-soft" href="#practice">
                <ListChecks size={18} aria-hidden="true" /> الأسئلة الخمسة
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
              حلّ سؤالك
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
