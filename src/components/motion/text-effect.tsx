'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/utils';

/**
 * Reveal a headline word by word.
 *
 * Words, not characters: a per-character reveal on a serif display face reads
 * as a typewriter gimmick and hurts screen-reader pacing. The full string stays
 * in the accessible name; the animated spans are `aria-hidden` and the visible
 * text is exposed once.
 */
function TextEffect({
  children,
  className,
  as: Tag = 'span',
  delay = 0,
  stagger = 0.045,
}: {
  children: string;
  className?: string;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  delay?: number;
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  const words = children.split(' ');

  if (reduce) {
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Tag className={cn('inline-block', className)} aria-label={children} data-reveal>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden className="inline-block overflow-hidden">
          <motion.span
            className="inline-block"
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{
              duration: 0.7,
              delay: delay + index * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
            {index < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export { TextEffect };
