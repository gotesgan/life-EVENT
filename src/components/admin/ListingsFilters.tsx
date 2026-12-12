'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { FilterBar, FilterField } from './FilterBar';
import { LISTING_FILTER_KEYS } from '@/app/admin/_lib/listing-filter-keys';
import { useUrlFilters, type UrlParams } from './use-url-filters';
import { cn } from '@/lib/utils';

export interface Option {
  value: string;
  label: string;
}

export interface ListingsFiltersProps {
  current: UrlParams;
  categoryOptions: ReadonlyArray<Option>;
  locationOptions: ReadonlyArray<Option>;
  resultCount: number;
}

const PUBLICATION_OPTIONS: Option[] = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'UNPUBLISHED', label: 'Unpublished' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const VERIFICATION_OPTIONS: Option[] = [
  { value: 'UNVERIFIED', label: 'Unverified' },
  { value: 'PENDING', label: 'Verification pending' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'REJECTED', label: 'Verification rejected' },
];

const FEATURED_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'true', label: 'Featured' },
  { value: 'false', label: 'Not featured' },
] as const;

function SelectField({
  id,
  label,
  placeholder,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string | undefined;
  options: ReadonlyArray<Option>;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <FilterField>
      <Label htmlFor={id} className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
        {label}
      </Label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || undefined)}
        className="h-9 w-full border border-input bg-background px-2 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FilterField>
  );
}

/**
 * Listing filters, all persisted in the URL.
 *
 * The free-text field is debounced and only writes when the value actually
 * differs from the URL, because every keystroke would otherwise push a
 * navigation. The remaining controls write immediately on change.
 */
export function ListingsFilters({
  current,
  categoryOptions,
  locationOptions,
  resultCount,
}: ListingsFiltersProps) {
  const { setValue, navigate, isPending } = useUrlFilters(current);

  const [query, setQuery] = useState(current.q ?? '');
  const appliedQuery = current.q ?? '';
  const lastApplied = useRef(appliedQuery);

  useEffect(() => {
    if (query === lastApplied.current) return;
    const timer = setTimeout(() => {
      if (query === appliedQuery) {
        lastApplied.current = query;
        return;
      }
      lastApplied.current = query;
      setValue('q', query.length > 0 ? query : undefined);
    }, 350);
    return () => clearTimeout(timer);
  }, [appliedQuery, query, setValue]);

  const featured = current.isFeatured ?? 'all';
  const activeCount = LISTING_FILTER_KEYS.filter((key) => current[key]).length;

  return (
    <FilterBar
      activeCount={activeCount}
      pending={isPending}
      summary={`${resultCount} matching ${resultCount === 1 ? 'listing' : 'listings'}`}
      onClear={() => {
        setQuery('');
        const cleared: UrlParams = {};
        for (const key of LISTING_FILTER_KEYS) cleared[key] = undefined;
        navigate(cleared);
      }}
    >
      <FilterField>
        <Label
          htmlFor="listing-search"
          className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase"
        >
          Search
        </Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle"
            aria-hidden
          />
          <Input
            id="listing-search"
            placeholder="Name, tagline or description"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={120}
            className="h-9 pl-8 text-sm"
          />
        </div>
      </FilterField>

      <SelectField
        id="listing-publication"
        label="Publication"
        placeholder="Any status"
        value={current.publicationStatus}
        options={PUBLICATION_OPTIONS}
        onChange={(value) => setValue('publicationStatus', value)}
      />

      <SelectField
        id="listing-verification"
        label="Verification"
        placeholder="Any status"
        value={current.verificationStatus}
        options={VERIFICATION_OPTIONS}
        onChange={(value) => setValue('verificationStatus', value)}
      />

      <SelectField
        id="listing-category"
        label="Category"
        placeholder="Any category"
        value={current.categoryId}
        options={categoryOptions}
        onChange={(value) => setValue('categoryId', value)}
      />

      <SelectField
        id="listing-location"
        label="Location"
        placeholder="Any location"
        value={current.locationId}
        options={locationOptions}
        onChange={(value) => setValue('locationId', value)}
      />

      <FilterField>
        <p className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">Featured</p>
        <div className="flex border border-input">
          {FEATURED_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() =>
                setValue('isFeatured', option.value === 'all' ? undefined : option.value)
              }
              aria-pressed={featured === option.value}
              className={cn(
                'flex-1 px-2 py-1.5 text-xs transition-colors',
                featured === option.value
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </FilterField>
    </FilterBar>
  );
}
