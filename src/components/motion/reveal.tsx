'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';

type RevealAs = 'div' | 'section' | 'li' | 'span';

/**
 * A single element that fades and lifts into view once.
 *
 * The primitive every page reaches for when it needs one reveal rather than a
 * staggered group. `delay` is in seconds and exists so a hero can sequence its
 * eyebrow, headline and search bar without a timeline.
 */
function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  as = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: RevealAs;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  const animation = {
    className,
    'data-reveal': true,
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
  };

  switch (as) {
    case 'li':
      return <motion.li {...animation}>{children}</motion.li>;
    case 'section':
      return <motion.section {...animation}>{children}</motion.section>;
    case 'span':
      return <motion.span {...animation}>{children}</motion.span>;
    default:
      return <motion.div {...animation}>{children}</motion.div>;
  }
}

export { Reveal };
