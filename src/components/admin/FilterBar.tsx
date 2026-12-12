'use client';

import type { ReactNode } from 'react';
import { Filter, Loader2, X } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { cn } from '@/lib/utils';

export interface FilterBarProps {
  children: ReactNode;
  onClear?: () => void;
  /** Number of applied filters, shown as a count next to the heading. */
  activeCount?: number;
  /** True while the filtered result is re-rendering on the server. */
  pending?: boolean;
  /** Small hint on the right, e.g. the result count. */
  summary?: ReactNode;
  label?: string;
}

/**
 * The filter strip that sits above every admin table.
 *
 * It renders immediately — it takes its values from props rather than from a
 * suspended data read — so the page never shows an empty band where the
 * controls belong. The pending spinner replaces nothing; it only adds a quiet
 * "updating" cue while the server re-renders the table beneath.
 */
export function FilterBar({
  children,
  onClear,
  activeCount = 0,
  pending = false,
  summary,
  label = 'Filters',
}: FilterBarProps) {
  return (
    <section aria-label={label} className="mt-4 border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Filter className="size-3.5 text-muted-foreground" aria-hidden />
          <span className="font-mono text-[10px] tracking-[0.12em] text-foreground uppercase">
            {label}
          </span>
          {activeCount > 0 ? (
            <span className="text-xs text-muted-foreground">{activeCount} applied</span>
          ) : null}
          {pending ? (
            <Loader2
              className="size-3.5 animate-spin text-muted-foreground"
              aria-label="Updating results"
            />
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {summary ? (
            <span className="hidden text-xs text-muted-foreground md:inline">{summary}</span>
          ) : null}
          {onClear && activeCount > 0 ? (
            <Button variant="ghost" size="sm" onClick={onClear}>
              <X className="size-3.5" aria-hidden />
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </section>
  );
}

export interface FilterFieldProps {
  children: ReactNode;
  /** Optional second row content, e.g. a date pair inside one field slot. */
  hint?: ReactNode;
  className?: string;
}

export function FilterField({ children, hint, className }: FilterFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {children}
      {hint ? <div className="text-[11px] text-muted-foreground">{hint}</div> : null}
    </div>
  );
}

/**
 * Visible label for a control that has no `label` prop (a segmented control, a
 * group of checkboxes). It exists so those controls are named by a real page
 * element and match the input labels beside them.
 */
export function FilterFieldLabel({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">{children}</p>;
}
