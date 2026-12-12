import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface SectionHeadingProps {
  title: ReactNode;
  /** Small uppercase label above the title. Avoid restating the title. */
  eyebrow?: ReactNode;
  description?: ReactNode;
  /**
   * "View all" link slot, right-aligned. Pass a link already labelled — this
   * component does not invent link text.
   */
  action?: ReactNode;
  /** Heading level. Defaults to `h2`; use `h3` inside an already-titled section. */
  level?: 2 | 3;
  className?: string;
  id?: string;
}

/**
 * Section title with an optional eyebrow, description and trailing action.
 *
 * Never auto-appends the entity name (`Facilities at …`), which the competitor
 * research identified as the pattern that makes pages read as machine-generated.
 */
export function SectionHeading({
  title,
  eyebrow,
  description,
  action,
  level = 2,
  className,
  id,
}: SectionHeadingProps) {
  const Heading = level === 2 ? 'h2' : 'h3';

  return (
    <div id={id} className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">{eyebrow}</p>
        ) : null}
        <Heading className="mt-1 font-serif text-2xl leading-tight tracking-[-0.02em]">
          {title}
        </Heading>
        {description ? (
          <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
