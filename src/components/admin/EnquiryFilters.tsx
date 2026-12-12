'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { FilterBar, FilterField, FilterFieldLabel } from './FilterBar';
import { ENQUIRY_FILTER_KEYS } from './filter-keys';
import { useUrlFilters, type UrlParams } from './use-url-filters';
import { ADMIN_STATUS_ORDER } from '@/server/domain/enquiry-status';
import { ENQUIRY_LABELS, labelFor } from './status';
import { cn } from '@/lib/utils';

export interface EnquiryFiltersProps {
  current: UrlParams;
  categoryOptions: Array<{ value: string; label: string }>;
  listingOptions: Array<{ value: string; label: string }>;
  eventTypeOptions: Array<{ value: string; label: string }>;
  assigneeOptions: Array<{ value: string; label: string }>;
  resultCount: number;
}

const STATUS_OPTIONS = ADMIN_STATUS_ORDER.map((status) => ({
  value: status,
  label: labelFor(ENQUIRY_LABELS, status),
}));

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
  options: ReadonlyArray<{ value: string; label: string }>;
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

function SegmentedField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <FilterField>
      <FilterFieldLabel>{label}</FilterFieldLabel>
      <div className="flex border border-input">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={cn(
              'flex-1 px-2 py-1.5 text-xs transition-colors',
              value === option.value
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </FilterField>
  );
}

/**
 * Enquiry inbox filters, all persisted in the URL.
 *
 * Same contract as the listings filters: the free-text field is debounced and
 * only writes when the value genuinely changed, every other control writes
 * immediately, and "Clear" removes every filter key rather than only the ones
 * this component happens to know about.
 */
export function EnquiryFilters({
  current,
  categoryOptions,
  listingOptions,
  eventTypeOptions,
  assigneeOptions,
  resultCount,
}: EnquiryFiltersProps) {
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

  const duplicate = current.flaggedDuplicate ?? 'all';
  const sort = current.sort ?? 'newest';
  const activeCount = ENQUIRY_FILTER_KEYS.filter((key) => current[key]).length;

  // The inbox filter matches the enquiry-level owner (the same value the
  // "Assignee" column shows), not per-provider-lead assignment. The label says
  // so, because the overview tile counts unassigned *provider leads* and the two
  // figures legitimately differ.
  const assigneeOptionsWithUnassigned = [
    { value: 'unassigned', label: 'Unassigned owner' },
    ...assigneeOptions,
  ];

  return (
    <FilterBar
      activeCount={activeCount}
      pending={isPending}
      summary={`${resultCount} matching ${resultCount === 1 ? 'enquiry' : 'enquiries'}`}
      onClear={() => {
        setQuery('');
        const cleared: UrlParams = {};
        for (const key of ENQUIRY_FILTER_KEYS) cleared[key] = undefined;
        cleared.sort = undefined;
        navigate(cleared);
      }}
    >
      <FilterField>
        <Label
          htmlFor="enquiry-search"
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
            id="enquiry-search"
            placeholder="Reference, name, email or phone"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={120}
            className="h-9 pl-8 text-sm"
          />
        </div>
      </FilterField>

      <SelectField
        id="enquiry-status"
        label="Status"
        placeholder="Any status"
        value={current.status}
        options={STATUS_OPTIONS}
        onChange={(value) => setValue('status', value)}
      />

      <SelectField
        id="enquiry-assignee"
        label="Assignee"
        placeholder="Anyone"
        value={current.assignedAdminId}
        options={assigneeOptionsWithUnassigned}
        onChange={(value) => setValue('assignedAdminId', value)}
      />

      <SelectField
        id="enquiry-category"
        label="Category"
        placeholder="Any category"
        value={current.categoryId}
        options={categoryOptions}
        onChange={(value) => setValue('categoryId', value)}
      />

      <SelectField
        id="enquiry-listing"
        label="Business"
        placeholder="Any business"
        value={current.listingId}
        options={listingOptions}
        onChange={(value) => setValue('listingId', value)}
      />

      <SelectField
        id="enquiry-event-type"
        label="Event type"
        placeholder="Any event type"
        value={current.eventTypeId}
        options={eventTypeOptions}
        onChange={(value) => setValue('eventTypeId', value)}
      />

      <SegmentedField
        label="Possible duplicate"
        value={duplicate}
        options={[
          { value: 'all', label: 'All' },
          { value: 'true', label: 'Flagged' },
          { value: 'false', label: 'Not flagged' },
        ]}
        onChange={(value) => setValue('flaggedDuplicate', value === 'all' ? undefined : value)}
      />

      <FilterField>
        <Label
          htmlFor="enquiry-created-from"
          className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase"
        >
          Created from
        </Label>
        <Input
          id="enquiry-created-from"
          type="date"
          value={current.createdFrom ?? ''}
          onChange={(event) => setValue('createdFrom', event.target.value || undefined)}
          className="h-9 text-sm"
        />
      </FilterField>

      <FilterField>
        <Label
          htmlFor="enquiry-created-to"
          className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase"
        >
          Created to
        </Label>
        <Input
          id="enquiry-created-to"
          type="date"
          value={current.createdTo ?? ''}
          onChange={(event) => setValue('createdTo', event.target.value || undefined)}
          className="h-9 text-sm"
        />
      </FilterField>

      <SegmentedField
        label="Order"
        value={sort}
        options={[
          { value: 'newest', label: 'Newest' },
          { value: 'oldest', label: 'Oldest' },
        ]}
        onChange={(value) => setValue('sort', value === 'newest' ? undefined : value)}
      />
    </FilterBar>
  );
}
