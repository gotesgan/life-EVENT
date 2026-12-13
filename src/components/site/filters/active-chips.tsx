import Link from 'next/link';
import { X } from 'lucide-react';

import type { SearchAppliedFilter } from '@/server/dto/listing.dto';

/**
 * The applied-filter chips.
 *
 * Each chip carries the query string that results from removing exactly that
 * filter, so the UI never reconstructs filter state and cannot accidentally
 * drop a neighbouring filter.
 */
export function ActiveChips({
  chips,
  clearHref,
}: {
  chips: readonly SearchAppliedFilter[];
  clearHref: string;
}) {
  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Applied filters">
      {chips.map((chip) => (
        <li key={chip.code}>
          <Link
            href={chip.removeHref}
            className="inline-flex items-center gap-1.5 border border-border bg-muted/60 px-2.5 py-1 text-xs text-foreground transition-colors hover:border-foreground/40"
            aria-label={`Remove filter: ${chip.label} ${chip.displayValue}`}
          >
            <span className="font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
              {chip.label}
            </span>
            <span>{chip.displayValue}</span>
            <X className="size-3 text-subtle" aria-hidden />
          </Link>
        </li>
      ))}
      <li>
        <Link
          href={clearHref}
          className="px-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Clear all
        </Link>
      </li>
    </ul>
  );
}
