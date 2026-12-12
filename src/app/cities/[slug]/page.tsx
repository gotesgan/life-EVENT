import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Skeleton } from '@/components/shadcn/skeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SiteShell } from '@/components/site/site-shell';
import { VenueCard } from '@/components/site/venue-card';
import { getAppUrl } from '@/lib/env';
import { NotFoundError } from '@/lib/errors';
import { searchQuerySchema } from '@/lib/validation/search';
import { listCategories, resolveLocationOrThrow } from '@/server/services/catalog.service';
import { searchPublicListings } from '@/server/services/search.service';
import { getRevealedSlugs, publicListingCards } from '@/lib/listing-privacy';

interface CityPageProps {
  params: Promise<{ slug: string }>;
}

const PREVIEW_PAGE_SIZE = 12;

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const location = await resolveLocationOrThrow(slug);
    const title = `${location.name} wedding and event venues`;
    const description =
      location.description ??
      `Find wedding and event businesses working in ${location.name} — venues, photographers, caterers, decorators and more — with published prices and a single enquiry form.`;

    return {
      title,
      description,
      alternates: { canonical: `/cities/${location.slug}` },
      openGraph: {
        type: 'website',
        title,
        description,
        url: `${getAppUrl()}/cities/${location.slug}`,
      },
    };
  } catch {
    return { title: 'Location not found', robots: { index: false, follow: false } };
  }
}

async function CityLanding({ slug }: { slug: string }) {
  const { connection } = await import('next/server');
  await connection();

  let location;
  try {
    location = await resolveLocationOrThrow(slug);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  if (!location.isActive) notFound();

  const query = searchQuerySchema.parse({
    location: location.slug,
    page: 1,
    pageSize: PREVIEW_PAGE_SIZE,
    sort: 'recommended',
  });

  const revealed = await getRevealedSlugs();
  const [rawResults, categories] = await Promise.all([
    searchPublicListings({
      query,
      rawParams: { location: location.slug },
      basePath: `/cities/${location.slug}`,
    }),
    listCategories(),
  ]);
  const results = {
    ...rawResults,
    cards: publicListingCards(rawResults.cards, revealed),
  };

  // Only categories that actually have published listings in this city, so the
  // page never links to an empty combination.
  const populated = categories
    .filter((category) => category.listingCount > 0)
    .sort((a, b) => b.listingCount - a.listingCount)
    .slice(0, 8);

  return (
    <>
      <PageHeader
        eyebrow="Where the wedding is"
        title={`Venues and vendors in ${location.name}`}
        description={
          location.description ??
          `Providers that work in ${location.name}, with the prices and capacity they have chosen to publish.`
        }
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Cities', href: '/cities' },
          { label: location.name },
        ]}
      />

      {populated.length > 0 ? (
        <section className="mt-10">
          <SectionHeading
            eyebrow="Browse"
            title={`Categories in ${location.name}`}
            action={
              <Link
                href={`/vendors?location=${location.slug}`}
                className="inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline"
              >
                All listings
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            }
          />
          <ul className="mt-4 grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
            {populated.map((category) => (
              <li key={category.slug} className="border-r border-b border-border bg-background">
                <Link
                  href={`/vendors?category=${category.slug}&location=${location.slug}`}
                  className="group flex h-full flex-col justify-between gap-6 p-4 transition-colors hover:bg-muted/60"
                >
                  <div>
                    <h3 className="font-serif text-lg leading-tight tracking-[-0.015em]">
                      {category.name}
                    </h3>
                    {category.shortDescription ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {category.shortDescription}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
                      {category.listingCount} {category.listingCount === 1 ? 'listing' : 'listings'}
                    </span>
                    <ArrowUpRight
                      className="size-4 text-subtle transition-colors group-hover:text-accent-strong"
                      aria-hidden
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-12">
        <SectionHeading
          eyebrow="Published listings"
          title={`${results.pagination.totalItems} ${
            results.pagination.totalItems === 1 ? 'business' : 'businesses'
          } in ${location.name}`}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={`/vendors?location=${location.slug}`}>See all with filters</Link>
            </Button>
          }
        />

        {results.cards.length > 0 ? (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.cards.map((listing, index) => (
              <li key={listing.id}>
                <VenueCard listing={listing} priority={index === 0} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 border border-border p-10 text-center">
            <p className="font-serif text-2xl">No published businesses in {location.name} yet</p>
            <p className="mx-auto mt-2 max-w-[52ch] text-sm text-muted-foreground">
              Nothing has been published for this location so far. Browse the full directory instead
              — many businesses work beyond the city they are based in.
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/vendors">Browse all businesses</Link>
            </Button>
          </div>
        )}
      </section>

      <p className="mt-10 max-w-[72ch] text-xs leading-relaxed text-subtle">
        Businesses registered elsewhere often declare {location.name} as a service area, so a city
        search does not miss providers based in a neighbouring area.
      </p>
    </>
  );
}

export default function CityPage({ params }: CityPageProps) {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
        <Suspense
          fallback={
            <div className="flex flex-col gap-6">
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-10 w-1/2" />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton key={index} className="aspect-[4/3] rounded-none" />
                ))}
              </div>
            </div>
          }
        >
          <CityRoute params={params} />
        </Suspense>
      </div>
    </SiteShell>
  );
}

async function CityRoute({ params }: CityPageProps) {
  const { slug } = await params;
  return <CityLanding slug={slug} />;
}
