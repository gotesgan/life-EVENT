import type { ReactNode } from 'react';
import Link from 'next/link';

import { cn } from '@/lib/utils';

export interface Breadcrumb {
  label: string;
  /** Omit on the final crumb — it renders as the current page. */
  href?: string;
}

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Small label above the title, e.g. a listing count or a category name. */
  eyebrow?: ReactNode;
  /** Buttons or links, right-aligned on wide screens and stacked on narrow ones. */
  actions?: ReactNode;
  breadcrumbs?: ReadonlyArray<Breadcrumb>;
  className?: string;
  id?: string;
}

/**
 * Page title block: optional breadcrumbs, an eyebrow, one `<h1>`, an optional
 * description and an actions slot.
 *
 * Exactly one `PageHeader` per page — it owns the `h1`. The title is Fraunces
 * and the supporting labels are mono, which is the same hierarchy the public
 * pages use; the admin is denser but not a different product.
 */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  breadcrumbs,
  className,
  id,
}: PageHeaderProps) {
  const hasBreadcrumbs = Boolean(breadcrumbs && breadcrumbs.length > 0);

  return (
    <header id={id} className={cn('flex flex-col gap-4', className)}>
      {hasBreadcrumbs ? (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
            {breadcrumbs?.map((crumb, index) => {
              const isLast = index === (breadcrumbs?.length ?? 0) - 1;
              return (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 ? (
                    <span aria-hidden className="text-border">
                      /
                    </span>
                  ) : null}
                  {crumb.href && !isLast ? (
                    <Link href={crumb.href} className="transition-colors hover:text-foreground">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={isLast ? 'page' : undefined}
                      className="text-muted-foreground"
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="font-mono text-[10px] tracking-[0.14em] text-accent-strong uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-1 font-serif text-[clamp(1.75rem,2.4vw,2.5rem)] leading-[1.05] tracking-[-0.03em]">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>

        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
