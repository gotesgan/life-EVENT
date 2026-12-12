'use client';

import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/shadcn/sheet';
import { FilterPanel, type FilterBounds, type FilterFacets } from './filter-panel';

/** The filter rail on a phone: the same panel, inside a sheet. */
export function MobileFilterSheet({
  facets,
  bounds,
  activeCount,
}: {
  facets: FilterFacets;
  bounds?: FilterBounds;
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="lg:hidden">
          <SlidersHorizontal className="size-4" aria-hidden />
          Filters
          {activeCount > 0 ? (
            <span className="ml-1 font-mono text-[10px] text-accent-strong">{activeCount}</span>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(92vw,380px)] gap-0 p-0">
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle className="font-serif text-lg">Filters</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-4">
          <FilterPanel facets={facets} bounds={bounds} idPrefix="mobile" flush />
        </div>
      </SheetContent>
    </Sheet>
  );
}
