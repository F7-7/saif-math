import { motion } from 'motion/react';
import { ArrowDown, FlaskConical, Sparkles } from 'lucide-react';
import { EXAMPLE_2, LESSON } from '../content/book';
import { EASE_OUT } from '../components/ui';

const CX = [70, 150, 230, 318, 398];
const CY = [96, 170, 244];

function HeroArt() {
  const m = EXAMPLE_2;
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 470 360">
        <defs>
          <linearGradient id="hg-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#60a5fa" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* glass card */}
        <rect x="10" y="40" width="450" height="260" rx="28" fill="rgba(15,23,42,0.55)" stroke="rgba(148,163,184,0.22)" />

        <line x1="32" y1="62" x2="32" y2="278" stroke="url(#hg-bar)" strokeWidth="5" strokeLinecap="round" />
        <line x1="272" y1="62" x2="272" y2="278" stroke="url(#hg-bar)" strokeWidth="5" strokeLinecap="round" />

        {[0, 1, 2].map((k) => (
          <line
            key={`d${k}`}
            className="hero-diag down"
            style={{ animationDelay: `${k * 0.35}s` }}
            x1={CX[k] - 22}
            y1={CY[0] - 30}
            x2={CX[k + 2] + 22}
            y2={CY[2] + 14}
            pathLength={1}
          />
        ))}
        {[0, 1, 2].map((k) => (
          <line
            key={`u${k}`}
            className="hero-diag up"
            style={{ animationDelay: `${2.6 + k * 0.35}s` }}
            x1={CX[k] - 22}
            y1={CY[2] + 14}
            x2={CX[k + 2] + 22}
            y2={CY[0] - 30}
            pathLength={1}
          />
        ))}

        {m.map((row, r) =>
          row.map((v, c) => (
            <text key={`${r}${c}`} x={CX[c]} y={CY[r]} textAnchor="middle" fontSize="30" fontWeight="700" fill="#f1f5f9">
              {v}
            </text>
          )),
        )}
        {m.map((row, r) =>
          [0, 1].map((c) => (
            <text key={`e${r}${c}`} x={CX[c + 3]} y={CY[r]} textAnchor="middle" fontSize="30" fontWeight="600" fill="#64748b">
              {row[c]}
            </text>
          )),
        )}

        <g className="hero-result" filter="url(#glow)">
          <rect x="150" y="300" width="170" height="48" rx="16" fill="#2563eb" />
          <text x="235" y="332" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff" direction="ltr">
            det = −93
          </text>
        </g>

        <g className="hero-float f1">
          <rect x="378" y="6" width="74" height="40" rx="12" fill="rgba(139,92,246,0.25)" stroke="rgba(167,139,250,0.5)" />
          <text x="415" y="32" textAnchor="middle" fontSize="17" fontWeight="700" fill="#ddd6fe" direction="ltr">
            ad − cb
          </text>
        </g>
        <g transform="translate(14 306)">
         <g className="hero-float f2">
          <rect x="0" y="0" width="82" height="40" rx="12" fill="rgba(6,182,212,0.18)" stroke="rgba(34,211,238,0.45)" />
          <text x="41" y="26" textAnchor="middle" fontSize="16" fontWeight="700" fill="#a5f3fc" direction="ltr">
            x = Dₓ/|C|
          </text>
         </g>
        </g>
      </svg>
    </div>
  );
}

export function Hero() {
  const item = (i: number) => ({
    initial: { opacity: 0, transform: 'translateY(16px)' },
    animate: { opacity: 1, transform: 'translateY(0px)' },
    transition: { duration: 0.7, ease: EASE_OUT, delay: 0.1 + i * 0.08 },
  });

  return (
    <header className="hero" id="hero">
      <div className="wrap hero-inner">
        <div>
          <motion.span className="hero-badge" {...item(0)}>
            <span className="pulse" aria-hidden="true" />
            الدرس <bdi>{LESSON.number}</bdi> · الفصل 2: المصفوفات · {LESSON.grade}
          </motion.span>
          <motion.p className="hero-greeting" {...item(1)}>
            أهلًا بك! هل تعلم أن مصفوفة صغيرة تستطيع حساب مساحة إقليم نمر؟
          </motion.p>
          <motion.h1 {...item(2)}>
            <span className="grad">المحدِّدات</span> وقاعدة كرامر
          </motion.h1>
          <motion.p className="hero-en" lang="en" dir="ltr" style={{ textAlign: 'right' }} {...item(3)}>
            {LESSON.titleEn}
          </motion.p>
          <motion.p className="hero-pitch" {...item(4)}>
            رحلة قصيرة من رقمين على قطر… إلى حل ثلاث معادلات في ثلاثة مجاهيل. شاهد، جرّب بنفسك، ثم تحدَّ نفسك.
          </motion.p>
          <motion.div className="hero-cta" {...item(5)}>
            <a className="btn btn-primary btn-lg" href="#intro">
              ابدأ التعلم
              <ArrowDown size={20} aria-hidden="true" />
            </a>
            <a className="btn btn-ghost btn-lg" href="#lab">
              <FlaskConical size={20} aria-hidden="true" />
              المختبر التفاعلي
            </a>
          </motion.div>
          <motion.dl className="student-card" {...item(6)}>
            <div className="full">
              <dt className="k">إعداد الطالب</dt>
              <dd className="v" style={{ margin: 0 }}>
                {LESSON.student}
              </dd>
            </div>
            <div>
              <dt className="k">المادة</dt>
              <dd className="v" style={{ margin: 0 }}>
                {LESSON.subject}
              </dd>
            </div>
            <div>
              <dt className="k">الصف</dt>
              <dd className="v" style={{ margin: 0 }}>
                {LESSON.grade}
              </dd>
            </div>
            <div>
              <dt className="k">رقم الدرس</dt>
              <dd className="v" style={{ margin: 0 }}>
                <bdi>{LESSON.number}</bdi>
              </dd>
            </div>
            <div>
              <dt className="k">صفحات الكتاب</dt>
              <dd className="v" style={{ margin: 0 }}>
                <bdi>{LESSON.pages}</bdi>
              </dd>
            </div>
          </motion.dl>
        </div>
        <motion.div
          initial={{ opacity: 0, transform: 'scale(0.96)' }}
          animate={{ opacity: 1, transform: 'scale(1)' }}
          transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.25 }}
        >
          <HeroArt />
          <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: 'var(--fs-xs)', marginTop: '0.5rem' }}>
            <Sparkles size={14} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> قاعدة الأقطار على محدِّدة المثال 2 من الكتاب
          </p>
        </motion.div>
      </div>
      <a className="scroll-cue" href="#intro" aria-label="انزل إلى بداية الدرس">
        <span className="mouse" />
      </a>
    </header>
  );
}
