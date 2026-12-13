import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { Skeleton } from '@/components/shadcn/skeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SiteShell } from '@/components/site/site-shell';
import { VenueCard } from '@/components/site/venue-card';
import { getRevealedSlugs, publicListingCards } from '@/lib/listing-privacy';
import { searchQuerySchema } from '@/lib/validation/search';
import { listCategories } from '@/server/services/catalog.service';
import { searchPublicListings } from '@/server/services/search.service';

export const metadata: Metadata = {
  title: 'Corporate events — venues, catering, AV and offsites',
  description:
    'Corporate venues, conference and AV production, corporate catering and team offsites, with published prices and capacity. Filter by city and send an enquiry per business.',
  alternates: { canonical: '/corporate-events' },
};

/** The corporate subcategories, in the order the section presents them. */
const CORPORATE_CATEGORY_SLUGS = [
  'corporate-venues',
  'conference-and-av',
  'corporate-catering',
  'team-offsites',
] as const;

const WHY: readonly { title: string; body: string }[] = [
  {
    title: 'Published day rates, not quotes',
    body: 'Conference venues and AV houses list their day rates and capacity, so a budget check does not need a phone call.',
  },
  {
    title: 'One enquiry per supplier',
    body: 'Send a brief to the venue, the caterer and the AV house separately — each one answers on its own.',
  },
  {
    title: 'Names unlock on enquiry',
    body: 'Compare the published facts first. The business name and contact details appear when you send the enquiry.',
  },
];

async function CorporateCategories() {
  await connection();

  // `listCategories()` returns the tree (roots with their `children`), so the
  // corporate subcategories have to be flattened out of it rather than looked up
  // in the top-level array.
  const roots = await listCategories();
  const flattened = roots.flatMap((category) => [category, ...category.children]);
  const bySlug = new Map(flattened.map((category) => [category.slug, category]));

  return (
    <ul className="grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
      {CORPORATE_CATEGORY_SLUGS.map((slug) => {
        const category = bySlug.get(slug);
        if (!category) return null;
        return (
          <li key={category.id} className="border-r border-b border-border bg-background">
            <Link
              href={`/vendors?category=${encodeURIComponent(category.slug)}`}
              className="group flex h-full flex-col justify-between gap-6 p-5 transition-colors hover:bg-muted/60"
            >
              <div>
                <p className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                  {category.listingCount} {category.listingCount === 1 ? 'listing' : 'listings'}
                </p>
                <h3 className="mt-2 font-serif text-xl leading-tight tracking-[-0.015em]">
                  {category.name}
                </h3>
                {category.shortDescription ? (
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {category.shortDescription}
                  </p>
                ) : null}
              </div>
              <ArrowUpRight
                className="size-4 text-subtle transition-colors group-hover:text-accent-strong"
                aria-hidden
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

async function CorporateListings() {
  await connection();

  const result = await searchPublicListings({
    query: searchQuerySchema.parse({
      category: 'corporate-events',
      page: 1,
      pageSize: 4,
      sort: 'recommended',
    }),
    rawParams: { category: 'corporate-events' },
    basePath: '/corporate-events',
  });
  const revealed = await getRevealedSlugs();
  const cards = publicListingCards(result.cards, revealed);

  if (cards.length === 0) {
    return (
      <div className="border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
        No corporate listings are published yet. New suppliers are being added — the team can be
        reached from{' '}
        <Link href="/contact" className="text-foreground underline underline-offset-4">
          the contact page
        </Link>
        .
      </div>
    );
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((listing, index) => (
        <li key={listing.id}>
          <VenueCard listing={listing} priority={index === 0} />
        </li>
      ))}
    </ul>
  );
}

export default function CorporateEventsPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="For work, not just weddings"
          title="Corporate events"
          description="Conference venues, AV production, corporate catering and team offsites — with the prices and capacity each supplier publishes. Names unlock when you enquire."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Corporate events' }]}
        />

        <section className="mt-10">
          <SectionHeading
            id="corporate-categories"
            title="What you need for a corporate event"
            action={
              <Link
                href="/vendors?category=corporate-events"
                className="inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline"
              >
                Browse all corporate suppliers
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            }
          />
          <div className="mt-4">
            <Suspense
              fallback={
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-36 rounded-none" />
                  ))}
                </div>
              }
            >
              <CorporateCategories />
            </Suspense>
          </div>
        </section>

        <section className="mt-12">
          <SectionHeading
            id="corporate-listings"
            title="Corporate suppliers"
            description="Every published corporate listing. Filter by city, budget and capacity on the full results page."
            action={
              <Link
                href="/vendors?category=corporate-events"
                className="inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline"
              >
                All corporate suppliers
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            }
          />
          <div className="mt-4">
            <Suspense
              fallback={
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="aspect-[4/3] rounded-none" />
                  ))}
                </div>
              }
            >
              <CorporateListings />
            </Suspense>
          </div>
        </section>

        <section className="mt-12">
          <SectionHeading id="corporate-how" title="How a corporate enquiry works" />
          <ul className="mt-4 grid gap-px border border-border bg-border md:grid-cols-3">
            {WHY.map((item) => (
              <li key={item.title} className="bg-background p-6">
                <h3 className="font-serif text-xl tracking-[-0.015em]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteShell>
  );
}
