'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { FilterBar, FilterField } from './FilterBar';
import { CUSTOMER_FILTER_KEYS } from './filter-keys';
import { useUrlFilters, type UrlParams } from './use-url-filters';

export interface CustomersFiltersProps {
  current: UrlParams;
  resultCount: number;
}

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'DEACTIVATED', label: 'Deactivated' },
];

const ROLE_OPTIONS = [
  { value: 'CUSTOMER', label: 'Customer' },
  { value: 'ADMIN', label: 'Administrator' },
];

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

/**
 * Customer moderation filters, persisted in the URL.
 *
 * Same debounce rule as the other admin filter strips: the text field writes
 * only when the debounced value actually differs from the URL's.
 */
export function CustomersFilters({ current, resultCount }: CustomersFiltersProps) {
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

  const activeCount = CUSTOMER_FILTER_KEYS.filter((key) => current[key]).length;

  return (
    <FilterBar
      activeCount={activeCount}
      pending={isPending}
      summary={`${resultCount} matching ${resultCount === 1 ? 'account' : 'accounts'}`}
      onClear={() => {
        setQuery('');
        const cleared: UrlParams = {};
        for (const key of CUSTOMER_FILTER_KEYS) cleared[key] = undefined;
        navigate(cleared);
      }}
    >
      <FilterField>
        <Label
          htmlFor="customer-search"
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
            id="customer-search"
            placeholder="Name or email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={120}
            className="h-9 pl-8 text-sm"
          />
        </div>
      </FilterField>

      <SelectField
        id="customer-status"
        label="Status"
        placeholder="Any status"
        value={current.status}
        options={STATUS_OPTIONS}
        onChange={(value) => setValue('status', value)}
      />

      <SelectField
        id="customer-role"
        label="Role"
        placeholder="Any role"
        value={current.role}
        options={ROLE_OPTIONS}
        onChange={(value) => setValue('role', value)}
      />
    </FilterBar>
  );
}
