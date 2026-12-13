import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';

import { Button } from '@/components/shadcn/button';
import { Skeleton } from '@/components/shadcn/skeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SiteShell } from '@/components/site/site-shell';
import { VenueCard } from '@/components/site/venue-card';
import { ActiveChips } from '@/components/site/filters/active-chips';
import { FilterPanel } from '@/components/site/filters/filter-panel';
import { MobileFilterSheet } from '@/components/site/filters/mobile-filter-sheet';
import { ResultsPagination } from '@/components/site/filters/pagination';
import { SearchBar } from '@/components/site/filters/search-bar';
import { SortSelect } from '@/components/site/filters/sort-select';
import { normaliseSearchParams, type RawSearchParams } from '@/components/filters/searchParams';
import { buildQuery, clearAllFilters } from '@/lib/filter-state';
import { AppError } from '@/lib/errors';
import { pluralise } from '@/lib/format';
import { searchQuerySchema } from '@/lib/validation/search';
import { getRevealedSlugs, publicListingCards } from '@/lib/listing-privacy';
import {
  getCatalogBounds,
  listAmenities,
  listCategories,
  listEventTypes,
  listLocations,
} from '@/server/services/catalog.service';
import { searchPublicListings } from '@/server/services/search.service';

export const metadata: Metadata = {
  title: 'Venues and event vendors, with published prices',
  description:
    'Filter banquet halls, destination estates, lawns and hotels by city, event type, budget and guest count. Every listing shows the price the business published.',
  alternates: { canonical: '/vendors' },
};

function ResultsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="border border-border">
          <Skeleton className="aspect-[4/3] rounded-none" />
          <div className="space-y-2 p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function SearchResults({ rawParams }: { rawParams: RawSearchParams }) {
  await connection();

  const normalised = normaliseSearchParams(rawParams);
  const parsed = searchQuerySchema.safeParse(normalised);

  if (!parsed.success) {
    return (
      <div className="border border-border p-8 text-center">
        <p className="font-serif text-xl">Those filters are not valid</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Part of the address could not be understood. Start again from the unfiltered list.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/vendors">Browse all venues</Link>
        </Button>
      </div>
    );
  }

  const query = parsed.data;

  let result;
  try {
    result = await searchPublicListings({ query, rawParams, basePath: '/vendors' });
  } catch (error) {
    if (error instanceof AppError) {
      return (
        <div className="border border-border p-8 text-center">
          <p className="font-serif text-xl">We could not apply those filters</p>
          <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/vendors">Clear every filter</Link>
          </Button>
        </div>
      );
    }
    throw error;
  }

  const [categories, cities, eventTypes, amenities, bounds] = await Promise.all([
    listCategories(),
    listLocations({ type: 'CITY' }),
    listEventTypes(),
    listAmenities(),
    getCatalogBounds(),
  ]);

  // `listCategories` returns roots with their children nested. The filter
  // needs the venue subcategories too (Banquet Halls, Hotels & Resorts, …), so
  // flatten one level — the catalogue is two levels deep by design.
  const flatCategories = categories.flatMap((root) => [root, ...root.children]);

  const facets = {
    categories: flatCategories.map((category) => ({
      slug: category.slug,
      name: category.name,
      listingCount: category.listingCount,
    })),
    locations: cities.map((city) => ({ slug: city.slug, name: city.name })),
    eventTypes: eventTypes.map((eventType) => ({ slug: eventType.slug, name: eventType.name })),
    amenities: amenities.map((amenity) => ({
      code: amenity.code,
      label: amenity.label,
      groupLabel: amenity.groupLabel,
    })),
  };

  const { pagination, appliedFilters, activeFilterCount, context } = result;
  const from = pagination.totalItems === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1;
  const to = Math.min(pagination.page * pagination.pageSize, pagination.totalItems);

  const revealed = await getRevealedSlugs();
  const cards = publicListingCards(result.cards, revealed);

  const clearHref = `/vendors${buildQuery(clearAllFilters(normalised, { keep: ['category'] }))}`;

  return (
    <>
      <PageHeader
        eyebrow="The directory"
        title={context.category ? context.category.name : 'Venues and event vendors'}
        description={
          context.category
            ? `Every published ${context.category.name.toLowerCase()} listing, filtered and sorted in one place. Names unlock when you enquire.`
            : 'Banquet halls, destination estates, lawns and hotels — plus the photographers, caterers and planners who make the day. Every listing shows the price the business published.'
        }
        breadcrumbs={
          context.category
            ? [
                { label: 'Home', href: '/' },
                { label: 'Categories', href: '/categories' },
                { label: context.category.name },
              ]
            : [{ label: 'Home', href: '/' }, { label: 'Vendors' }]
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-[calc(var(--site-header-height)+1rem)]">
            <FilterPanel facets={facets} bounds={bounds} idPrefix="sidebar" />
          </div>
        </aside>

        <div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="w-full sm:min-w-0 sm:flex-1">
                <SearchBar />
              </div>
              <div className="flex items-center gap-2">
                <MobileFilterSheet
                  facets={facets}
                  bounds={bounds}
                  activeCount={activeFilterCount}
                />
                <SortSelect />
              </div>
            </div>

            <ActiveChips chips={appliedFilters} clearHref={clearHref} />
          </div>

          <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-border pb-3">
            <p className="text-xs text-muted-foreground">
              {pagination.totalItems === 0 ? (
                'No venues'
              ) : (
                <>
                  Showing <span className="font-medium text-foreground">{from}</span>–
                  <span className="font-medium text-foreground">{to}</span> of{' '}
                  <span className="font-medium text-foreground">{pagination.totalItems}</span>{' '}
                  {pluralise(pagination.totalItems, 'venue', 'venues')}
                </>
              )}
            </p>
            {activeFilterCount > 0 ? (
              <p className="font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
                {activeFilterCount} {activeFilterCount === 1 ? 'filter' : 'filters'} applied
              </p>
            ) : null}
          </div>

          {cards.length > 0 ? (
            <ul
              className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
              aria-label="Search results"
            >
              {cards.map((listing, index) => (
                <li key={listing.id}>
                  <VenueCard listing={listing} priority={index === 0} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 border border-border p-10 text-center">
              <p className="font-serif text-2xl tracking-[-0.02em]">
                No venues match these filters
              </p>
              <p className="mx-auto mt-2 max-w-[52ch] text-sm text-muted-foreground">
                Every filter is a real constraint, so a narrow combination can legitimately return
                nothing. Try widening the budget, removing the guest count, or starting from a venue
                type.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button asChild>
                  <Link href={clearHref}>Clear all filters</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/categories">Browse categories</Link>
                </Button>
              </div>
            </div>
          )}

          <ResultsPagination page={pagination.page} totalPages={pagination.totalPages} />
        </div>
      </div>
    </>
  );
}

export default async function VendorsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const rawParams = await searchParams;

  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
        <Suspense
          fallback={
            <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
              <Skeleton className="hidden h-[600px] rounded-none lg:block" />
              <ResultsSkeleton />
            </div>
          }
        >
          <SearchResults rawParams={rawParams} />
        </Suspense>
      </div>
    </SiteShell>
  );
}
