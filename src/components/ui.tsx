import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'motion/react';
import { useRef, type ReactNode } from 'react';

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** Entrance curve for scroll reveals (strong ease-out). */
const ENTER = [0.22, 1, 0.36, 1] as const;

/** Blocks rise and settle as they scroll into view (explanatory content: 700ms, once). */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 28,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, transform: `translateY(${y}px) scale(0.985)` }}
      whileInView={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.7, ease: ENTER, delay }}
    >
      {children}
    </motion.div>
  );
}

/*
 * Section heading choreography, in order: the index chip pops in, a hairline draws,
 * the title rises out of a mask, then the English name and the lead follow (80 ms apart).
 * Behind it, the section number drifts slower than the page (scroll-linked parallax).
 * Reduced motion: opacity only, no parallax.
 */
const headV: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const popV: Variants = {
  hidden: { opacity: 0, transform: 'scale(0.85)' },
  show: { opacity: 1, transform: 'scale(1)', transition: { duration: 0.5, ease: EASE_OUT } },
};
const ruleV: Variants = {
  hidden: { transform: 'scaleX(0)' },
  show: { transform: 'scaleX(1)', transition: { duration: 0.7, ease: EASE_IN_OUT } },
};
const riseV: Variants = {
  hidden: { transform: 'translateY(105%)' },
  show: { transform: 'translateY(0%)', transition: { duration: 0.9, ease: ENTER } },
};
const fadeUpV: Variants = {
  hidden: { opacity: 0, transform: 'translateY(14px)' },
  show: { opacity: 1, transform: 'translateY(0px)', transition: { duration: 0.7, ease: ENTER } },
};
const fadeV: Variants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.4 } } };

export function SectionHead({
  index,
  title,
  en,
  lead,
  pages,
}: {
  index: string;
  title: ReactNode;
  en?: string;
  lead?: ReactNode;
  pages?: string;
}) {
  const reduce = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const ghostY = useTransform(scrollYProgress, [0, 1], ['translateY(45%)', 'translateY(-45%)']);
  const v = (variants: Variants) => (reduce ? fadeV : variants);

  return (
    <motion.div
      ref={ref}
      className="section-head"
      variants={headV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
    >
      <motion.span className="ghost-idx" data-idx={index} aria-hidden="true" style={reduce ? undefined : { transform: ghostY }} />
      <div className="eyebrow">
        <motion.span className="idx" variants={v(popV)}>
          {index}
        </motion.span>
        {pages && (
          <motion.span className="page-ref" variants={fadeV}>
            الكتاب ص <bdi dir="ltr">{pages}</bdi>
          </motion.span>
        )}
        <motion.span className="head-rule" aria-hidden="true" variants={reduce ? {} : ruleV} />
      </div>
      <h2 className="section-title">
        <span className="mask">
          <motion.span className="mask-inner" variants={v(riseV)}>
            {title}
          </motion.span>
        </span>
        {en && (
          <motion.span className="en" lang="en" variants={v(fadeUpV)}>
            {en}
          </motion.span>
        )}
      </h2>
      {lead && (
        <motion.p className="lead" variants={v(fadeUpV)}>
          {lead}
        </motion.p>
      )}
    </motion.div>
  );
}

export function Concept({ label = 'مفهوم أساسي', title, children }: { label?: string; title: ReactNode; children: ReactNode }) {
  return (
    <div className="concept">
      <span className="concept-label">{label}</span>
      <h3>{title}</h3>
      {children}
    </div>
  );
}
