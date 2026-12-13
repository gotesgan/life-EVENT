'use client';

import { useState } from 'react';

import { Checkbox } from '@/components/shadcn/checkbox';
import { Label } from '@/components/shadcn/label';
import {
  clearAllFilters,
  readList,
  setSingleValue,
  toggleFlag,
  toggleListValue,
  type QueryParams,
} from '@/lib/filter-state';
import { cn } from '@/lib/utils';
import { useFilterNavigation } from '@/components/filters/useFilterNavigation';

export interface FilterFacets {
  categories: ReadonlyArray<{ slug: string; name: string; listingCount?: number }>;
  locations: ReadonlyArray<{ slug: string; name: string }>;
  eventTypes: ReadonlyArray<{ slug: string; name: string }>;
  amenities: ReadonlyArray<{ code: string; label: string; groupLabel: string | null }>;
}

export interface FilterBounds {
  priceMin?: number | null;
  priceMax?: number | null;
  capacityMin?: number | null;
  capacityMax?: number | null;
}

const COLLAPSE_THRESHOLD = 8;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-border py-4 first:pt-0 last:border-b-0">
      <h3 className="mb-2.5 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

function CheckboxRow({
  id,
  label,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: () => void;
}) {
  return (
    <div className="flex items-center gap-2 py-1">
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <Label htmlFor={id} className="cursor-pointer text-sm font-normal text-muted-foreground">
        {label}
      </Label>
    </div>
  );
}

function CollapsibleList({
  options,
  selected,
  onToggle,
  idPrefix,
}: {
  options: ReadonlyArray<{ value: string; label: string }>;
  selected: readonly string[];
  onToggle: (value: string) => void;
  idPrefix: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const collapsible = options.length > COLLAPSE_THRESHOLD;
  const visible = collapsible && !expanded ? options.slice(0, COLLAPSE_THRESHOLD) : options;

  return (
    <>
      <div className="flex flex-col">
        {visible.map((option) => (
          <CheckboxRow
            key={option.value}
            id={`${idPrefix}-${option.value}`}
            label={option.label}
            checked={selected.includes(option.value)}
            onCheckedChange={() => onToggle(option.value)}
          />
        ))}
      </div>
      {collapsible ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 text-xs font-medium text-foreground underline-offset-4 hover:underline"
        >
          {expanded ? 'Show fewer' : `Show ${options.length - COLLAPSE_THRESHOLD} more`}
        </button>
      ) : null}
    </>
  );
}

/**
 * One numeric bound. The URL stores `priceMin` / `priceMax` as single numbers,
 * not a `min-max` range, so this commits one key at a time.
 */
function NumberField({
  id,
  label,
  value,
  onCommit,
}: {
  id: string;
  label: string;
  value: number | null;
  onCommit: (value: number | null) => void;
}) {
  const [local, setLocal] = useState(value === null ? '' : String(value));
  const [syncedFrom, setSyncedFrom] = useState(value);

  // Keep the input in step when the URL changes underneath it (clear all, a
  // removed chip, back/forward).
  if (value !== syncedFrom) {
    setSyncedFrom(value);
    setLocal(value === null ? '' : String(value));
  }

  const commit = () => {
    const parsed = local.trim() === '' ? null : Number(local);
    onCommit(parsed !== null && Number.isFinite(parsed) ? parsed : null);
  };

  return (
    <label htmlFor={id} className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        value={local}
        onChange={(event) => setLocal(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit();
        }}
        placeholder="Any"
        className="h-9 w-full border border-input bg-background px-2 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
      />
    </label>
  );
}

function parseBound(raw: string | undefined): number | null {
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/**
 * The browse filter rail.
 *
 * Every control writes to the URL through `useFilterNavigation`; nothing keeps
 * local filter state, so the server-rendered grid is always consistent with
 * what the controls show. The universal filters are here; category attribute
 * filters are the next increment.
 */
export function FilterPanel({
  facets,
  bounds,
  idPrefix,
  flush = false,
}: {
  facets: FilterFacets;
  bounds?: FilterBounds;
  idPrefix: string;
  flush?: boolean;
}) {
  const nav = useFilterNavigation();
  const category = nav.params.category ?? '';
  const location = nav.params.location ?? '';
  const eventTypes = readList(nav.params, 'eventType');
  const amenities = readList(nav.params, 'amenity');

  const amenityGroups = new Map<string, Array<{ code: string; label: string }>>();
  for (const amenity of facets.amenities) {
    const key = amenity.groupLabel ?? 'Other facilities';
    const bucket = amenityGroups.get(key) ?? [];
    bucket.push({ code: amenity.code, label: amenity.label });
    amenityGroups.set(key, bucket);
  }

  const update = (mutate: (params: QueryParams) => QueryParams) => nav.update(mutate);

  return (
    <div className={cn(!flush && 'border border-border bg-card p-4')}>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-[10px] tracking-[0.14em] text-foreground uppercase">Filters</p>
        <button
          type="button"
          onClick={() => nav.push(clearAllFilters(nav.params))}
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Clear all
        </button>
      </div>

      <Section title="Venue type">
        <select
          id={`${idPrefix}-category`}
          value={category}
          onChange={(event) =>
            update((params) => setSingleValue(params, 'category', event.target.value || undefined))
          }
          className="h-9 w-full border border-input bg-background px-2 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <option value="">All categories</option>
          {facets.categories.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
              {typeof item.listingCount === 'number' ? ` (${item.listingCount})` : ''}
            </option>
          ))}
        </select>
      </Section>

      <Section title="City">
        <select
          id={`${idPrefix}-location`}
          value={location}
          onChange={(event) =>
            update((params) => setSingleValue(params, 'location', event.target.value || undefined))
          }
          className="h-9 w-full border border-input bg-background px-2 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <option value="">Anywhere in India</option>
          {facets.locations.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </Section>

      <Section title="Event type">
        <CollapsibleList
          idPrefix={`${idPrefix}-event`}
          options={facets.eventTypes.map((item) => ({ value: item.slug, label: item.name }))}
          selected={eventTypes}
          onToggle={(value) => update((params) => toggleListValue(params, 'eventType', value))}
        />
      </Section>

      <Section title="Budget">
        <p className="mb-2 text-xs text-muted-foreground">
          Per the price unit each business publishes.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            id={`${idPrefix}-price-min`}
            label="Minimum"
            value={parseBound(nav.params.priceMin)}
            onCommit={(value) =>
              update((params) =>
                setSingleValue(params, 'priceMin', value === null ? undefined : String(value)),
              )
            }
          />
          <NumberField
            id={`${idPrefix}-price-max`}
            label="Maximum"
            value={parseBound(nav.params.priceMax)}
            onCommit={(value) =>
              update((params) =>
                setSingleValue(params, 'priceMax', value === null ? undefined : String(value)),
              )
            }
          />
        </div>
        {bounds?.priceMin || bounds?.priceMax ? (
          <p className="mt-2 font-mono text-[10px] text-subtle">
            Catalogue: {bounds.priceMin ?? '—'} – {bounds.priceMax ?? '—'}
          </p>
        ) : null}
      </Section>

      <Section title="Guests">
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            id={`${idPrefix}-capacity-min`}
            label="At least"
            value={parseBound(nav.params.capacityMin)}
            onCommit={(value) =>
              update((params) =>
                setSingleValue(params, 'capacityMin', value === null ? undefined : String(value)),
              )
            }
          />
          <NumberField
            id={`${idPrefix}-capacity-max`}
            label="At most"
            value={parseBound(nav.params.capacityMax)}
            onCommit={(value) =>
              update((params) =>
                setSingleValue(params, 'capacityMax', value === null ? undefined : String(value)),
              )
            }
          />
        </div>
      </Section>

      <Section title="Facilities">
        <div className="flex flex-col gap-3">
          {[...amenityGroups.entries()].map(([group, items]) => (
            <div key={group}>
              <p className="mb-1 text-[11px] text-subtle">{group}</p>
              <CollapsibleList
                idPrefix={`${idPrefix}-amenity-${group}`}
                options={items.map((item) => ({ value: item.code, label: item.label }))}
                selected={amenities}
                onToggle={(value) => update((params) => toggleListValue(params, 'amenity', value))}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Show only">
        <div className="flex flex-col">
          <CheckboxRow
            id={`${idPrefix}-verified`}
            label="Verified venues"
            checked={nav.params.verified === 'true'}
            onCheckedChange={() => update((params) => toggleFlag(params, 'verified'))}
          />
          <CheckboxRow
            id={`${idPrefix}-featured`}
            label="Featured"
            checked={nav.params.featured === 'true'}
            onCheckedChange={() => update((params) => toggleFlag(params, 'featured'))}
          />
        </div>
      </Section>
    </div>
  );
}
