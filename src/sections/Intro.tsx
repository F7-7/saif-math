import { AnimatePresence, motion } from 'motion/react';
import { BookOpenCheck, Calculator, Lightbulb, Target } from 'lucide-react';
import { useState } from 'react';
import { Reveal, SectionHead, EASE_OUT } from '../components/ui';

const OPTIONS = [
  'نقيس أطوال الأضلاع على الأرض بشريط قياس',
  'نرسم المثلث على ورق مربعات ونعدّ المربعات',
  'نستعمل إحداثيات الرؤوس الثلاثة مع المحدِّدات',
  'لا يمكن حساب المساحة دون زيارة الإقليم',
];

const VOCAB: [string, string][] = [
  ['المحدِّدة', 'determinant'],
  ['محدِّدة الدرجة الثانية', 'second-order determinant'],
  ['محدِّدة الدرجة الثالثة', 'third-order determinant'],
  ['قاعدة الأقطار', 'diagonal rule'],
  ['مصفوفة المعاملات', 'coefficient matrix'],
  ['قاعدة كرامر', "Cramer's Rule"],
];

export function Intro() {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <section className="section" id="intro" aria-labelledby="intro-title">
      <div className="wrap">
        <SectionHead
          index="01"
          pages="83"
          title={<span id="intro-title">لماذا نتعلم المحدِّدات؟</span>}
          en="Why?"
          lead="قبل أي قانون… فكّر في هذا الموقف الحقيقي من مقدمة الدرس."
        />

        <div className="think">
          <Reveal className="panel" delay={0.05}>
            <p className="think-q">
              لتحديد الإقليم الذي يعيش فيه أحد النمور، تتبّعه عالم حيوانات بجهاز <bdi>GPS</bdi>. وبعد عدة أيام وجد أن الإقليم
              مثلّث الشكل، ومعه إحداثيات رؤوسه الثلاثة فقط.
            </p>
            <p style={{ marginTop: '0.75rem', color: 'var(--ink-2)', fontWeight: 600 }}>برأيك: ما أذكى طريقة لحساب مساحة الإقليم؟</p>
            <div className="choice-list" role="group" aria-label="اختر إجابتك">
              {OPTIONS.map((o, i) => (
                <button
                  key={o}
                  type="button"
                  className="choice"
                  aria-pressed={picked === i}
                  data-state={picked === null ? undefined : i === 2 ? 'correct' : picked === i ? 'wrong' : undefined}
                  onClick={() => setPicked(i)}
                >
                  <span className="letter" aria-hidden="true">
                    {['أ', 'ب', 'ج', 'د'][i]}
                  </span>
                  {o}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="panel" style={{ height: '100%', display: 'grid', alignContent: 'center' }} aria-live="polite">
              <AnimatePresence mode="wait">
                {picked === null ? (
                  <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center', color: 'var(--ink-3)' }}>
                    <Lightbulb size={40} style={{ margin: '0 auto 0.75rem', color: 'var(--blue-400)' }} aria-hidden="true" />
                    <p>اختر إجابة أولًا… ثم سنكشف الفكرة.</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="answer"
                    initial={{ opacity: 0, transform: 'translateY(10px)' }}
                    animate={{ opacity: 1, transform: 'translateY(0px)' }}
                    transition={{ duration: 0.4, ease: EASE_OUT }}
                  >
                    <p className="sub-title" style={{ marginBottom: '0.6rem' }}>
                      {picked === 2 ? 'تفكير رائع! 🎯' : 'فكرة معقولة، لكن هناك طريقة أذكى'}
                    </p>
                    <p style={{ color: 'var(--ink-2)' }}>
                      بعد تحديد إحداثيات رؤوس المنطقة، يمكن استعمال <strong>المصفوفات والمحدِّدات</strong> لحساب مساحتها مباشرة،
                      دون أي قياس على الأرض. في هذا الدرس ستتعلم كيف، وسنحسب مساحة إقليم النمر في المثال 3: <bdi>28 km²</bdi>.
                    </p>
                    <a className="btn btn-soft" href="#det2" style={{ marginTop: '1rem' }}>
                      لنبدأ من أبسط محدِّدة
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <div className="stack-lg" style={{ marginTop: 'clamp(2rem, 1.5rem + 2vw, 3.5rem)' }}>
          <Reveal>
            <div className="goals">
              <div className="goal">
                <span className="ico">
                  <BookOpenCheck size={22} aria-hidden="true" />
                </span>
                <div>
                  <h3 style={{ fontSize: 'var(--fs-md)' }}>فيما سبق</h3>
                  <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-2)' }}>درستَ حل أنظمة المعادلات جبريًا.</p>
                </div>
              </div>
              <div className="goal">
                <span className="ico">
                  <Target size={22} aria-hidden="true" />
                </span>
                <div>
                  <h3 style={{ fontSize: 'var(--fs-md)' }}>والآن</h3>
                  <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--ink-2)' }}>
                    أحسب المحدِّدات، وأحل أنظمة معادلات خطية باستعمال قاعدة كرامر.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <h3 className="sub-title" style={{ marginBottom: '0.9rem' }}>
              <Calculator size={22} aria-hidden="true" style={{ color: 'var(--blue-600)' }} />
              المفردات
            </h3>
            <div className="vocab">
              {VOCAB.map(([ar, en]) => (
                <span key={en}>
                  {ar}
                  <small lang="en">{en}</small>
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
