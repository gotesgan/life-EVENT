import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * Presentation helpers every admin table shares.
 *
 * These exist so the four tables (listings, enquiries, customers, audit) are
 * structurally the same instrument: the same header-to-row rhythm, the same way
 * of stopping a long value from wrapping a row. They render no chrome of their
 * own and hold no state, so they are safe from a Server Component and from a
 * Client Component alike.
 */

export interface AdminTableRegionProps {
  children: ReactNode;
  /** Optional heading that names the region for assistive technology. */
  label?: string;
  className?: string;
}

/** The table's own region: the filter-to-table gap and the horizontal scroll. */
export function AdminTableRegion({ children, label, className }: AdminTableRegionProps) {
  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      className={cn('mt-3 overflow-x-auto border border-border bg-card', className)}
    >
      {children}
    </div>
  );
}

export interface RowStackProps {
  children: ReactNode;
  className?: string;
}

/** A cell with a primary value and one or two supporting lines. */
export function RowStack({ children, className }: RowStackProps) {
  return <div className={cn('flex flex-col gap-0.5', className)}>{children}</div>;
}

export interface TruncatedProps {
  children: ReactNode;
  /** The full value. Without it a truncated cell is unreadable. */
  title: string;
  className?: string;
}

/** One line, ellipsised, with the full value available on hover. */
export function Truncated({ children, title, className }: TruncatedProps) {
  return (
    <span title={title} className={cn('block max-w-[28ch] truncate', className)}>
      {children}
    </span>
  );
}
