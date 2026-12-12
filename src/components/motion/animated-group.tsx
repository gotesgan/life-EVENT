'use client';

import * as React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

type Preset = 'fade' | 'slide-up' | 'scale';

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const item: Record<Preset, Variants> = {
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  },
  'slide-up': {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.97 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  },
};

/**
 * Stagger a group of children into view once.
 *
 * The group is a `motion.div` with `whileInView`, so it costs nothing until it
 * is near the viewport and never re-runs. Reduced-motion users get the final
 * state immediately — the content is never hidden behind an animation that
 * will not play.
 *
 * Each child is wrapped in its own `motion.div`, so the group is for content
 * that stacks; a grid should use `Reveal` per cell instead.
 */
function AnimatedGroup({
  children,
  className,
  preset = 'slide-up',
}: {
  children: React.ReactNode;
  className?: string;
  preset?: Preset;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
    >
      {React.Children.map(children, (child) =>
        child ? <motion.div variants={item[preset]}>{child}</motion.div> : null,
      )}
    </motion.div>
  );
}

export { AnimatedGroup };
