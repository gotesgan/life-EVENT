'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Search } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { buildQuery } from '@/lib/filter-state';
import { VENUE_TYPES } from './navigation';

/**
 * The homepage search: venue type, city and a free-text query.
 *
 * Deliberately not a filter wall — it collects the three things a visitor
 * already knows and hands them to the directory, which owns the full filter
 * surface. The type select is the five venue types rather than every category,
 * because the product is venues first; the vendor catalogue is one link away.
 */
export function HeroSearch({ cities }: { cities: ReadonlyArray<{ slug: string; name: string }> }) {
  const router = useRouter();
  const [typeId, setTypeId] = useState(VENUE_TYPES[0].id);
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('');

  function submit() {
    const type = VENUE_TYPES.find((item) => item.id === typeId) ?? VENUE_TYPES[0];
    const href = `/vendors${buildQuery({
      category: type.categorySlug,
      location: city || undefined,
      q: query.trim() || undefined,
    })}`;
    router.push(href);
  }

  return (
    <form
      role="search"
      className="mt-8 flex max-w-[680px] flex-col border border-foreground bg-background sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="relative flex-1 border-b border-border px-4 py-2.5 sm:border-r sm:border-b-0">
        <Label
          htmlFor="hero-venue-type"
          className="font-mono text-[9px] tracking-[0.14em] text-subtle uppercase"
        >
          Venue type
        </Label>
        <select
          id="hero-venue-type"
          value={typeId}
          onChange={(event) => setTypeId(event.target.value)}
          className="mt-1 w-full appearance-none bg-transparent pr-6 text-sm font-medium outline-none"
        >
          {VENUE_TYPES.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 bottom-3 size-4 text-muted-foreground"
          aria-hidden
        />
      </div>

      <div className="relative flex-1 border-b border-border px-4 py-2.5 sm:border-r sm:border-b-0">
        <Label
          htmlFor="hero-city"
          className="font-mono text-[9px] tracking-[0.14em] text-subtle uppercase"
        >
          City
        </Label>
        <select
          id="hero-city"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          className="mt-1 w-full appearance-none bg-transparent pr-6 text-sm font-medium outline-none"
        >
          <option value="">Anywhere in India</option>
          {cities.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 bottom-3 size-4 text-muted-foreground"
          aria-hidden
        />
      </div>

      <div className="flex-1 border-b border-border px-4 py-2.5 sm:border-r sm:border-b-0">
        <Label
          htmlFor="hero-query"
          className="font-mono text-[9px] tracking-[0.14em] text-subtle uppercase"
        >
          Search
        </Label>
        <div className="mt-1 flex items-center gap-2">
          <Search className="size-3.5 shrink-0 text-subtle" aria-hidden />
          <Input
            id="hero-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Banquet hall, lawn…"
            className="h-auto border-0 p-0 text-sm font-medium focus-visible:ring-0"
          />
        </div>
      </div>

      <Button type="submit" variant="accent" className="h-auto rounded-none px-6 py-4">
        Search venues
      </Button>
    </form>
  );
}
