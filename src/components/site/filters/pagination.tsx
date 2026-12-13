'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { setPage } from '@/lib/filter-state';
import { useFilterNavigation } from '@/components/filters/useFilterNavigation';

/**
 * Page navigation for the results grid.
 *
 * A window of five page numbers around the current page, plus first/last
 * affordances through the arrows. The URL is the state container, so every
 * control is a real navigation.
 */
export function ResultsPagination({ page, totalPages }: { page: number; totalPages: number }) {
  const nav = useFilterNavigation();

  if (totalPages <= 1) return null;

  const go = (next: number) => nav.update((params) => setPage(params, next));

  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);

  return (
    <nav aria-label="Results pages" className="mt-10 flex items-center justify-center gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" />
      </Button>

      {start > 1 ? (
        <>
          <Button variant="ghost" size="sm" onClick={() => go(1)}>
            1
          </Button>
          {start > 2 ? <span className="px-1 text-xs text-subtle">…</span> : null}
        </>
      ) : null}

      {pages.map((number) => (
        <Button
          key={number}
          variant={number === page ? 'default' : 'ghost'}
          size="sm"
          onClick={() => go(number)}
          aria-current={number === page ? 'page' : undefined}
          aria-label={`Page ${number}`}
        >
          {number}
        </Button>
      ))}

      {end < totalPages ? (
        <>
          {end < totalPages - 1 ? <span className="px-1 text-xs text-subtle">…</span> : null}
          <Button variant="ghost" size="sm" onClick={() => go(totalPages)}>
            {totalPages}
          </Button>
        </>
      ) : null}

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" />
      </Button>
    </nav>
  );
}
