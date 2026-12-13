import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  /** Icon slot. Rendered inside a tinted well; pass a 1.5px-stroke icon. */
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  size?: 'sm' | 'md';
  /**
   * The title element. Defaults to `p`: an empty state is not part of the page
   * outline, and injecting a heading level here would break the document
   * hierarchy on pages where it appears mid-section.
   */
  titleAs?: 'p' | 'h2' | 'h3';
  className?: string;
}

/**
 * Empty-result surface, used both for "no results for these filters" and for
 * "this list has nothing in it yet".
 *
 * The two cases usually deserve different copy and different actions; this
 * component only owns the layout, so the caller supplies both.
 */
export function EmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  size = 'md',
  titleAs: TitleTag = 'p',
  className,
}: EmptyStateProps) {
  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <div
      className={cn(
        'flex flex-col items-center text-center',
        size === 'sm' ? 'gap-2 py-6' : 'gap-3 py-10',
        className,
      )}
    >
      {icon ? (
        <span
          aria-hidden
          className="flex size-10 items-center justify-center border border-border bg-muted text-muted-foreground"
        >
          {icon}
        </span>
      ) : null}

      <TitleTag className="font-serif text-xl leading-tight tracking-[-0.015em]">{title}</TitleTag>
      {description ? (
        <p className="max-w-[52ch] text-sm leading-relaxed text-muted-foreground">{description}</p>
      ) : null}

      {hasActions ? (
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {primaryAction}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
