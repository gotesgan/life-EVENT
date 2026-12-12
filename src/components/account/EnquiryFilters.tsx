import Link from 'next/link';

import { buildQuery, setPage, setSingleValue, type QueryParams } from '@/lib/filter-state';
import { CUSTOMER_STATUS_LABELS } from '@/server/domain/enquiry-status';
import type { CustomerEnquirySummary } from '@/server/dto/enquiry.dto';
import { cn } from '@/lib/utils';

type EnquiryStatusValue = CustomerEnquirySummary['status'];

/**
 * The statuses a customer can filter by.
 *
 * `DUPLICATE` and `SPAM` are deliberately absent: both map to the single
 * customer-facing label "Closed", so offering them would present two identical
 * filters distinguished only by an internal code.
 */
const FILTERABLE: ReadonlyArray<{ value: EnquiryStatusValue; label: string }> = [
  { value: 'NEW', label: CUSTOMER_STATUS_LABELS.NEW },
  { value: 'CONTACTED', label: CUSTOMER_STATUS_LABELS.CONTACTED },
  { value: 'QUALIFIED', label: CUSTOMER_STATUS_LABELS.QUALIFIED },
  { value: 'SHARED_WITH_PROVIDER', label: CUSTOMER_STATUS_LABELS.SHARED_WITH_PROVIDER },
  { value: 'CONVERTED', label: CUSTOMER_STATUS_LABELS.CONVERTED },
  { value: 'LOST', label: CUSTOMER_STATUS_LABELS.LOST },
  { value: 'CANCELLED', label: CUSTOMER_STATUS_LABELS.CANCELLED },
];

export function isFilterableStatus(value: string | undefined): value is EnquiryStatusValue {
  return FILTERABLE.some((option) => option.value === value);
}

/**
 * Status filter chips, as links.
 *
 * Filter state lives entirely in the URL and is edited with the shared
 * `filter-state` helpers, so a status change resets pagination the same way it
 * does on the vendor search. No client JavaScript is involved: each chip is an
 * anchor the browser can open in a new tab.
 */
export function EnquiryStatusFilters({
  params,
  active,
}: {
  params: QueryParams;
  active: EnquiryStatusValue | null;
}) {
  return (
    <nav aria-label="Filter enquiries by status" className="mt-6">
      <ul className="flex flex-wrap gap-1.5">
        <li>
          <Link
            href={`/account/enquiries${buildQuery(setSingleValue(params, 'status', undefined))}`}
            aria-current={active === null ? 'page' : undefined}
            className={cn(
              'inline-block border px-3 py-1.5 text-xs font-medium transition-colors',
              active === null
                ? 'border-foreground bg-foreground text-background'
                : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
            )}
          >
            All
          </Link>
        </li>
        {FILTERABLE.map((option) => {
          const isActive = active === option.value;
          return (
            <li key={option.value}>
              <Link
                href={`/account/enquiries${buildQuery(
                  setSingleValue(params, 'status', option.value),
                )}`}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-block border px-3 py-1.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
                )}
              >
                {option.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Previous/next links built from the same query object, so filters survive. */
export function EnquiryPagination({
  params,
  page,
  totalPages,
}: {
  params: QueryParams;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Enquiry pages"
      className="mt-6 flex items-center justify-between border-t border-border pt-4"
    >
      {hasPrevious ? (
        <Link
          href={`/account/enquiries${buildQuery(setPage(params, page - 1))}`}
          rel="prev"
          className="text-xs font-medium underline-offset-4 hover:underline"
        >
          Previous
        </Link>
      ) : (
        <span className="text-xs text-subtle" aria-disabled="true">
          Previous
        </span>
      )}

      <p
        className="font-mono text-[10px] tracking-[0.1em] text-subtle uppercase"
        aria-live="polite"
      >
        Page {page} of {totalPages}
      </p>

      {hasNext ? (
        <Link
          href={`/account/enquiries${buildQuery(setPage(params, page + 1))}`}
          rel="next"
          className="text-xs font-medium underline-offset-4 hover:underline"
        >
          Next
        </Link>
      ) : (
        <span className="text-xs text-subtle" aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  );
}
