import katex from 'katex';
import { memo, useEffect, useMemo, useRef } from 'react';

interface TexProps {
  children: string;
  /** Display (block) math. */
  block?: boolean;
  className?: string;
  /** Accessible description read by screen readers instead of raw LaTeX. */
  label?: string;
}

/**
 * Renders LaTeX with KaTeX. Math is always laid out left-to-right inside the
 * Arabic RTL page, so equations never flip or reorder.
 * A display equation wider than its box scrolls sideways; only then does it
 * become keyboard-focusable so it can be scrolled without a mouse.
 */
export const Tex = memo(function Tex({ children, block, className, label }: TexProps) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => {
    try {
      return katex.renderToString(children, {
        displayMode: !!block,
        throwOnError: false,
        strict: 'ignore',
        output: 'htmlAndMathml',
      });
    } catch {
      return children;
    }
  }, [children, block]);

  useEffect(() => {
    const el = ref.current;
    if (!block || !el || typeof ResizeObserver === 'undefined') return;
    const sync = () => {
      if (el.scrollWidth > el.clientWidth + 1) {
        el.tabIndex = 0;
        el.setAttribute('role', 'region');
        el.setAttribute('aria-label', label ?? 'معادلة عريضة، مرّر أفقيًا');
      } else {
        el.removeAttribute('tabindex');
        if (!label) {
          el.removeAttribute('role');
          el.removeAttribute('aria-label');
        }
      }
    };
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    sync();
    return () => ro.disconnect();
  }, [block, html, label]);

  if (block) {
    return (
      <div
        ref={ref}
        dir="ltr"
        className={`tex tex-block${className ? ` ${className}` : ''}`}
        aria-label={label}
        role={label ? 'math' : undefined}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <span
      dir="ltr"
      className={`tex${className ? ` ${className}` : ''}`}
      aria-label={label}
      role={label ? 'math' : undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
