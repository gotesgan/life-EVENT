import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Skeleton } from '@/components/shadcn/skeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FilterNavigationProvider } from '@/components/filters/useFilterNavigation';
import { SiteShell } from '@/components/site/site-shell';
import { VenueCard } from '@/components/site/venue-card';
import { FilterPanel } from '@/components/site/filters/filter-panel';
import { MobileFilterSheet } from '@/components/site/filters/mobile-filter-sheet';
import { NotFoundError } from '@/lib/errors';
import { getAppUrl } from '@/lib/env';
import { searchQuerySchema } from '@/lib/validation/search';
import {
  getCatalogBounds,
  getCategoryDetail,
  listAmenities,
  listCategories,
  listEventTypes,
  listLocations,
} from '@/server/services/catalog.service';
import { searchPublicListings } from '@/server/services/search.service';
import { getRevealedSlugs, publicListingCards } from '@/lib/listing-privacy';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const detail = await getCategoryDetail(slug);
    const title = detail.category.metaTitle ?? `${detail.category.name} — venues and prices`;
    const description =
      detail.category.metaDescription ??
      detail.category.shortDescription ??
      `Browse ${detail.listingCount} published ${detail.category.name.toLowerCase()} listings with prices, capacity and verification status, and send one enquiry to the businesses you choose.`;

    return {
      title,
      description,
      alternates: { canonical: `/categories/${detail.category.slug}` },
      openGraph: {
        type: 'website',
        title,
        description,
        url: `${getAppUrl()}/categories/${detail.category.slug}`,
      },
    };
  } catch {
    return {
      title: 'Category not found',
      robots: { index: false, follow: false },
    };
  }
}

async function CategoryLanding({ slug }: { slug: string }) {
  let detail;
  try {
    detail = await getCategoryDetail(slug);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  const { category, parent, children, listingCount } = detail;
  const browseHref = `/vendors?category=${encodeURIComponent(category.slug)}`;

  const revealed = await getRevealedSlugs();
  const [previewResult, categories, cities, eventTypes, amenities, bounds] = await Promise.all([
    searchPublicListings({
      query: searchQuerySchema.parse({
        category: category.slug,
        page: 1,
        pageSize: 6,
        sort: 'recommended',
      }),
      rawParams: { category: category.slug },
      basePath: '/vendors',
    }),
    listCategories(),
    listLocations({ type: 'CITY' }),
    listEventTypes(),
    listAmenities(),
    getCatalogBounds(),
  ]);
  const preview = { ...previewResult, cards: publicListingCards(previewResult.cards, revealed) };

  const flatCategories = categories.flatMap((root) => [root, ...root.children]);

  const facets = {
    categories: flatCategories.map((item) => ({
      slug: item.slug,
      name: item.name,
      listingCount: item.listingCount,
    })),
    locations: cities.map((item) => ({ slug: item.slug, name: item.name })),
    eventTypes: eventTypes.map((item) => ({ slug: item.slug, name: item.name })),
    amenities: amenities.map((item) => ({
      code: item.code,
      label: item.label,
      groupLabel: item.groupLabel,
    })),
  };

  return (
    <>
      <PageHeader
        eyebrow={`${listingCount} published ${listingCount === 1 ? 'listing' : 'listings'}`}
        title={category.name}
        description={category.shortDescription}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
          ...(parent ? [{ label: parent.name, href: `/categories/${parent.slug}` }] : []),
          { label: category.name },
        ]}
      />

      <FilterNavigationProvider basePath="/vendors" seed={{ category: category.slug }}>
        <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* The sidebar performs the search on `/vendors`, seeded with this
              category, so every control here lands on the results surface with
              the category already applied. */}
          <aside aria-label={`Filters for ${category.name}`} className="hidden lg:block">
            <div className="sticky top-[calc(var(--site-header-height)+1rem)]">
              <FilterPanel facets={facets} bounds={bounds} idPrefix="category" />
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <MobileFilterSheet facets={facets} bounds={bounds} activeCount={0} />
              {children.length > 0 ? (
                <ul
                  className="flex flex-wrap gap-1.5"
                  aria-label={`Subcategories of ${category.name}`}
                >
                  {children.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={`/categories/${child.slug}`}
                        className="inline-block border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                      >
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="mt-6">
              <SectionHeading
                title={`${category.name} listings`}
                description={
                  preview.cards.length < listingCount
                    ? `Showing the first ${preview.cards.length} of ${listingCount}.`
                    : undefined
                }
                action={
                  <Link
                    href={browseHref}
                    className="inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline"
                  >
                    See all {listingCount}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                }
              />
            </div>

            {preview.cards.length > 0 ? (
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {preview.cards.map((listing, index) => (
                  <li key={listing.id}>
                    <VenueCard listing={listing} priority={index === 0} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 border border-border p-10 text-center">
                <p className="font-serif text-2xl">No published listings yet</p>
                <p className="mx-auto mt-2 max-w-[52ch] text-sm text-muted-foreground">
                  This category has no published businesses at the moment. Browse the full directory
                  in the meantime.
                </p>
                <Button asChild variant="outline" className="mt-4">
                  <Link href="/vendors">Browse all venues</Link>
                </Button>
              </div>
            )}

            <div className="mt-10 flex flex-col items-start justify-between gap-4 border border-border bg-muted/40 p-6 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                  Still deciding?
                </p>
                <p className="mt-1 font-serif text-xl tracking-[-0.015em]">
                  Narrow it down to the ones that fit
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Filter by city, guest count, budget and facilities on the full results page.
                </p>
              </div>
              <Button asChild size="lg" className="shrink-0">
                <Link href={browseHref}>Browse all {listingCount} venues</Link>
              </Button>
            </div>

            {category.description ? (
              <div className="mt-8 max-w-[72ch] text-sm leading-relaxed text-muted-foreground">
                {category.description}
              </div>
            ) : null}

            <p className="mt-6 text-xs text-subtle">
              Prices shown are the ones each business published. Where nothing is published, the
              listing says “Price on request” rather than guessing.
            </p>
          </div>
        </div>
      </FilterNavigationProvider>
    </>
  );
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
        <Suspense
          fallback={
            <div className="flex flex-col gap-6">
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-10 w-1/2" />
              <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
                <Skeleton className="hidden h-[600px] rounded-none lg:block" />
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }, (_, index) => (
                    <Skeleton key={index} className="aspect-[4/3] rounded-none" />
                  ))}
                </div>
              </div>
            </div>
          }
        >
          <CategoryRoute params={params} />
        </Suspense>
      </div>
    </SiteShell>
  );
}

async function CategoryRoute({ params }: CategoryPageProps) {
  const { slug } = await params;
  return <CategoryLanding slug={slug} />;
}
