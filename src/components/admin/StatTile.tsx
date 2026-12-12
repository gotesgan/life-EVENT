import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type StatTone = 'default' | 'brand' | 'success' | 'warning' | 'danger';

export interface StatTileProps {
  /** What the number counts. Always a full phrase, never an abbreviation. */
  label: string;
  value: ReactNode;
  /** The unit the value is measured in (`%`, `days`). Never part of `value`. */
  unit?: string;
  /** What the number includes, and what it does not. */
  hint?: ReactNode;
  tone?: StatTone;
}

const TONE: Record<StatTone, string> = {
  default: 'text-foreground',
  brand: 'text-accent-strong',
  success: 'text-emerald-700',
  warning: 'text-amber-700',
  danger: 'text-destructive',
};

/**
 * One operational number.
 *
 * No deltas and no sparklines: the service returns a single value, and drawing
 * a trend from a value that has no history would be inventing data. When a
 * metric is zero this prints "0" — an honest zero beats a hidden row.
 *
 * The label sits above the number so a column of tiles scans as a column of
 * labels first, then values — the same order as a table header.
 */
export function StatTile({ label, value, unit, hint, tone = 'default' }: StatTileProps) {
  return (
    <div className="border border-border bg-card p-5">
      <p className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">{label}</p>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span
          className={cn(
            'font-mono text-3xl leading-none font-medium tracking-[-0.03em]',
            TONE[tone],
          )}
        >
          {value}
        </span>
        {unit ? <span className="font-mono text-xs text-muted-foreground">{unit}</span> : null}
      </p>
      {hint ? <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
