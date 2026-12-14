import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

/** Fade + small rise when the block scrolls into view (explanatory content: 600ms). */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 18,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, transform: `translateY(${y}px)` }}
      whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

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
  return (
    <Reveal className="section-head">
      <div className="eyebrow">
        <span className="idx">{index}</span>
        {pages && <span className="page-ref">
            الكتاب ص <bdi dir="ltr">{pages}</bdi>
          </span>}
      </div>
      <h2 className="section-title">
        {title}
        {en && (
          <span className="en" lang="en">
            {en}
          </span>
        )}
      </h2>
      {lead && <p className="lead">{lead}</p>}
    </Reveal>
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
