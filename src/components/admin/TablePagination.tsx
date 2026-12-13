'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { useUrlFilters, type UrlParams } from './use-url-filters';

export interface TablePaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  /** Current URL filters, so paging preserves every applied filter. */
  params: UrlParams;
  /** Plural noun for the count line, e.g. "listings". */
  itemLabel: string;
}

/**
 * Result count plus page controls.
 *
 * Paging is a URL write like every other filter, which is what keeps the filter
 * set intact across pages and makes page 4 of a filtered list shareable.
 *
 * The control is controlled, not uncontrolled: the active page is read back from
 * the same URL state the page was rendered from, so the selection and the URL
 * cannot disagree until the server round-trip lands.
 *
 * When there is only one page the strip still renders its count: "Showing 1–8 of
 * 8" is useful, and a footer that sometimes disappears makes the table height
 * jump. Only the controls are conditional.
 */
export function TablePagination({
  page,
  pageSize,
  totalItems,
  params,
  itemLabel,
}: TablePaginationProps) {
  const { navigate } = useUrlFilters(params);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  const requestedPage = Number(params.page ?? '');
  const activePage =
    Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= totalPages
      ? requestedPage
      : page;

  const start = Math.max(1, Math.min(activePage - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
      <p className="text-xs text-muted-foreground">
        {totalItems === 0
          ? `No ${itemLabel}`
          : `Showing ${from}–${to} of ${totalItems} ${itemLabel}`}
      </p>

      {totalPages > 1 ? (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate({ page: String(activePage - 1) }, { keepPage: true })}
            disabled={activePage <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </Button>

          {start > 1 ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ page: '1' }, { keepPage: true })}
              >
                1
              </Button>
              {start > 2 ? <span className="px-1 text-xs text-subtle">…</span> : null}
            </>
          ) : null}

          {pages.map((number) => (
            <Button
              key={number}
              variant={number === activePage ? 'default' : 'ghost'}
              size="sm"
              onClick={() => navigate({ page: String(number) }, { keepPage: true })}
              aria-current={number === activePage ? 'page' : undefined}
              aria-label={`Go to page ${number}`}
            >
              {number}
            </Button>
          ))}

          {end < totalPages ? (
            <>
              {end < totalPages - 1 ? <span className="px-1 text-xs text-subtle">…</span> : null}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ page: String(totalPages) }, { keepPage: true })}
              >
                {totalPages}
              </Button>
            </>
          ) : null}

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate({ page: String(activePage + 1) }, { keepPage: true })}
            disabled={activePage >= totalPages}
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
