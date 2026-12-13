'use client';

import { LISTING_SORT_OPTIONS, SORT_LABELS, type ListingSort } from '@/lib/validation/search';
import { setSingleValue } from '@/lib/filter-state';
import { useFilterNavigation } from '@/components/filters/useFilterNavigation';

/** Sort control. The URL is the state container, so this is a plain select. */
export function SortSelect() {
  const nav = useFilterNavigation();
  const value = (nav.params.sort as ListingSort | undefined) ?? 'recommended';

  return (
    <label className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="font-mono text-[10px] tracking-[0.12em] uppercase">Sort</span>
      <select
        value={value}
        onChange={(event) =>
          nav.update((params) =>
            setSingleValue(
              params,
              'sort',
              event.target.value === 'recommended' ? undefined : event.target.value,
            ),
          )
        }
        className="h-9 border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
      >
        {LISTING_SORT_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {SORT_LABELS[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
