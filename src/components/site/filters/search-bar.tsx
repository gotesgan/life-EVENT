'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

import { Input } from '@/components/shadcn/input';
import { setSingleValue } from '@/lib/filter-state';
import { useFilterNavigation } from '@/components/filters/useFilterNavigation';

/**
 * The directory search box.
 *
 * Typing is debounced and committed with `router.replace`, so a search cannot
 * flood the back button. A one-character query is below the server's minimum,
 * so it is not committed until it becomes usable.
 */
export function SearchBar({
  placeholder = 'Photographer, banquet hall, decorator…',
}: {
  placeholder?: string;
}) {
  const nav = useFilterNavigation();
  const current = nav.params.q ?? '';
  const [value, setValue] = useState(current);
  const [syncedFrom, setSyncedFrom] = useState(current);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (current !== syncedFrom) {
    setSyncedFrom(current);
    setValue(current);
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const commit = (next: string) => {
    const trimmed = next.trim();
    nav.update((params) => setSingleValue(params, 'q', trimmed.length >= 2 ? trimmed : undefined), {
      replace: true,
    });
  };

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
        aria-hidden
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          setValue(next);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => commit(next), 350);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            if (timer.current) clearTimeout(timer.current);
            commit(value);
          }
        }}
        placeholder={placeholder}
        aria-label="Search venues"
        className="h-11 pl-9"
      />
    </div>
  );
}
