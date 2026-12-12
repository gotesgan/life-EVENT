import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Skeleton } from '@/components/shadcn/skeleton';
import { Reveal } from '@/components/motion/reveal';
import { TextEffect } from '@/components/motion/text-effect';
import { SiteShell } from '@/components/site/site-shell';
import { VenueCard } from '@/components/site/venue-card';
import { DESTINATION_CITIES } from '@/components/site/navigation';
import { searchQuerySchema } from '@/lib/validation/search';
import { getRevealedSlugs, publicListingCards } from '@/lib/listing-privacy';
import { searchPublicListings } from '@/server/services/search.service';

export const metadata: Metadata = {
  title: 'Destination weddings — palaces, estates and resorts',
  description:
    'Plan a destination wedding in Jaipur, Lonavala or Pune. Compare venues with published prices, capacity and verification status before you enquire.',
  alternates: { canonical: '/destinations' },
};

/**
 * Destination weddings, curated over the cities the catalogue already covers.
 *
 * No new taxonomy: the page groups the destination cities that exist in the
 * location tree and links each one into the directory with the venue category
 * already applied. The venue grid below is the union of those city queries,
 * deduplicated, so a venue that appears in two searches is shown once.
 */
async function DestinationVenues() {
  await connection();

  const results = await Promise.all(
    DESTINATION_CITIES.map((city) =>
      searchPublicListings({
        query: searchQuerySchema.parse({
          category: 'venues',
          location: city.slug,
          page: 1,
          pageSize: 3,
          sort: 'recommended',
        }),
        rawParams: { category: 'venues', location: city.slug },
        basePath: '/vendors',
      }),
    ),
  );

  const revealed = await getRevealedSlugs();
  const seen = new Set<string>();
  const cards = results
    .flatMap((result) => publicListingCards(result.cards, revealed))
    .filter((card) => {
      if (seen.has(card.id)) return false;
      seen.add(card.id);
      return true;
    })
    .slice(0, 6);

  if (cards.length === 0) {
    return (
      <div className="border border-border p-8 text-center">
        <p className="font-serif text-xl">No destination venues yet</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse the full catalogue in the meantime.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/vendors">Browse all venues</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((listing, index) => (
        <li key={listing.id}>
          <VenueCard listing={listing} priority={index === 0} />
        </li>
      ))}
    </ul>
  );
}

export default function DestinationsPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-[1440px] px-4 pt-12 pb-14 lg:px-6 lg:pt-20">
        <Reveal>
          <p className="font-mono text-[11px] tracking-[0.16em] text-accent-strong uppercase">
            Destination weddings
          </p>
        </Reveal>

        <TextEffect
          as="h1"
          className="mt-5 max-w-[18ch] font-serif text-[clamp(2.5rem,5.5vw,4rem)] leading-[1] font-normal tracking-[-0.035em]"
          delay={0.05}
        >
          A wedding that travels.
        </TextEffect>

        <Reveal delay={0.15}>
          <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
            Palaces, hill estates and resorts within a drive of the city — with the price per plate
            and the guest capacity on the page. Pick a destination, then compare the venues that
            fit.
          </p>
        </Reveal>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-6">
          <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
            Choose a destination
          </p>
          <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">Three places to start</h2>

          <ul className="mt-8 grid gap-px border border-border bg-border md:grid-cols-3">
            {DESTINATION_CITIES.map((city) => (
              <li key={city.slug} className="bg-background">
                <Link
                  href={`/vendors?category=venues&location=${city.slug}`}
                  className="group flex h-full flex-col justify-between gap-10 p-6 transition-colors hover:bg-muted/60"
                >
                  <div>
                    <MapPin className="size-4 text-accent-strong" aria-hidden />
                    <h3 className="mt-3 font-serif text-2xl tracking-[-0.02em]">{city.label}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{city.note}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium">
                    See venues
                    <ArrowUpRight
                      className="size-3.5 transition-colors group-hover:text-accent-strong"
                      aria-hidden
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6">
        <div className="mb-8 flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
              Across the destinations
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">
              Venues worth the journey
            </h2>
          </div>
          <Link
            href="/vendors?category=venues"
            className="hidden items-center gap-1 text-xs font-medium underline-offset-4 hover:underline sm:inline-flex"
          >
            All venues
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="aspect-[4/3]" />
              ))}
            </div>
          }
        >
          <DestinationVenues />
        </Suspense>
      </section>
    </SiteShell>
  );
}
