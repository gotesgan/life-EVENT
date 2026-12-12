import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarCheck, Search } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Skeleton } from '@/components/shadcn/skeleton';
import { Reveal } from '@/components/motion/reveal';
import { TextEffect } from '@/components/motion/text-effect';
import { HeroMedia } from '@/components/site/hero-media';
import { HeroSearch } from '@/components/site/hero-search';
import { SiteShell } from '@/components/site/site-shell';
import { VenueCard } from '@/components/site/venue-card';
import { VENUE_TYPES } from '@/components/site/navigation';
import { searchQuerySchema } from '@/lib/validation/search';
import { getRevealedSlugs, publicListingCards } from '@/lib/listing-privacy';
import { listLocations } from '@/server/services/catalog.service';
import { searchPublicListings } from '@/server/services/search.service';
import { getSiteSettings } from '@/server/services/settings.service';

export const metadata: Metadata = {
  title: 'Banquet halls, destination weddings and venues, with published prices',
  description:
    'Compare banquet halls, destination estates, lawns and hotels across India. Every listing shows the price per plate, capacity and verification status before you enquire.',
  alternates: { canonical: '/' },
};

/*
 * The hero clip.
 *
 * A hosted 12-second loop (Cloudflare R2). Only its first nine seconds were cut
 * to loop seamlessly, so the player loops at 0:09 rather than at the file's end
 * — see `HeroMedia` for how the playhead is moved back. To change the video,
 * change the URL; there is no local file to replace.
 */
const HERO_VIDEO_URL = 'https://pub-4669c5f1fbd346d6994920d5422e4d3f.r2.dev/video/hero-loop.mp4';
const HERO_VIDEO_SEGMENT_END_SECONDS = 9;

const HERO_COPY = {
  eyebrow: 'Banquet halls · Destination weddings · Lawns · Hotels',
  title: 'Find the venue. See the price.',
  lede: 'Banquet halls, destination estates and open lawns across India — with the price per plate printed on the page, not hidden behind a phone call.',
  imageUrl: '/media/seed/home-hero-cover.jpg',
  imageAlt: 'A couple celebrating beneath a floral arch as confetti falls',
} as const;

/**
 * The hero's media and copy are static; only the clip URL comes from settings,
 * so the whole band streams rather than blocking the shell. The fallback renders
 * the same frame with the shipped defaults.
 */
async function HomeHeroLive() {
  await connection();
  const site = await getSiteSettings();

  return (
    <HomeHero
      videoUrl={site.heroVideoUrl || HERO_VIDEO_URL}
      videoSegmentEndSeconds={site.heroVideoSegmentEndSeconds}
    >
      <Suspense fallback={<SearchSkeleton />}>
        <HomeSearch />
      </Suspense>
    </HomeHero>
  );
}

async function HomeSearch() {
  await connection();
  const cities = await listLocations({ type: 'CITY' });

  return <HeroSearch cities={cities.map((city) => ({ slug: city.slug, name: city.name }))} />;
}

function SearchSkeleton() {
  return (
    <div className="mt-8 flex max-w-[680px] flex-col border border-foreground sm:flex-row">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="flex-1 border-b border-border px-4 py-3 sm:border-r sm:border-b-0"
        >
          <Skeleton className="h-2 w-16" />
          <Skeleton className="mt-2 h-4 w-24" />
        </div>
      ))}
      <Skeleton className="h-14 w-32 rounded-none bg-accent/30" />
    </div>
  );
}

function HomeHero({
  videoUrl,
  videoSegmentEndSeconds,
  children,
}: {
  videoUrl: string;
  videoSegmentEndSeconds: number;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto grid max-w-[1440px] items-end gap-10 px-4 pt-12 pb-16 lg:grid-cols-[1fr_620px] lg:gap-16 lg:px-6 lg:pt-20">
      <div>
        <Reveal>
          <p className="font-mono text-[11px] tracking-[0.16em] text-accent-strong uppercase">
            {HERO_COPY.eyebrow}
          </p>
        </Reveal>

        <TextEffect
          as="h1"
          className="mt-5 font-serif text-[clamp(2.75rem,6vw,4.5rem)] leading-[0.98] font-normal tracking-[-0.035em]"
          delay={0.05}
        >
          {HERO_COPY.title}
        </TextEffect>

        <Reveal delay={0.15}>
          <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-muted-foreground">
            {HERO_COPY.lede}
          </p>
        </Reveal>

        <Reveal delay={0.22}>{children}</Reveal>

        <Reveal delay={0.3}>
          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <li className="inline-flex items-center gap-1.5">
              <BadgeCheck className="size-3.5 text-accent-strong" aria-hidden />
              Verified venues
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CalendarCheck className="size-3.5 text-accent-strong" aria-hidden />
              Prices published by the venue
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Search className="size-3.5 text-accent-strong" aria-hidden />
              Names unlock when you enquire
            </li>
          </ul>
        </Reveal>
      </div>

      <Reveal delay={0.1} className="relative">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <HeroMedia
            videoSrc={videoUrl}
            posterSrc={HERO_COPY.imageUrl}
            posterAlt={HERO_COPY.imageAlt}
            segmentEndSeconds={videoSegmentEndSeconds}
          />
          <div className="absolute bottom-4 left-4 flex items-center gap-4 bg-background px-4 py-3">
            <span className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
              Price per plate
              <br />
              on every listing
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

async function TopPicks() {
  await connection();

  const result = await searchPublicListings({
    query: searchQuerySchema.parse({
      category: 'venues',
      verified: 'true',
      page: 1,
      pageSize: 4,
      sort: 'recommended',
    }),
    rawParams: { category: 'venues', verified: 'true' },
    basePath: '/vendors',
  });
  const revealed = await getRevealedSlugs();
  const cards = publicListingCards(result.cards, revealed);

  if (cards.length === 0) {
    return (
      <div className="border border-border p-8 text-center">
        <p className="font-serif text-xl">No top picks yet</p>
        <p className="mt-2 text-sm text-muted-foreground">Browse every venue in the meantime.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/vendors">Browse all venues</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul
      className={
        cards.length >= 3 ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-4' : 'grid gap-6 sm:grid-cols-2'
      }
    >
      {cards.map((listing, index) => (
        <li key={listing.id}>
          <VenueCard listing={listing} priority={index === 0} />
        </li>
      ))}
    </ul>
  );
}

async function CityStrip() {
  await connection();
  const cities = await listLocations({ type: 'CITY' });
  if (cities.length === 0) return null;

  return (
    <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
      {cities.slice(0, 12).map((city) => (
        <li key={city.id} className="bg-background">
          <Link
            href={`/vendors?location=${city.slug}`}
            className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/60"
          >
            <span className="text-sm font-medium">{city.name}</span>
            <ArrowUpRight
              className="size-4 text-subtle transition-colors group-hover:text-accent-strong"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <HomeHero
            videoUrl={HERO_VIDEO_URL}
            videoSegmentEndSeconds={HERO_VIDEO_SEGMENT_END_SECONDS}
          >
            <SearchSkeleton />
          </HomeHero>
        }
      >
        <HomeHeroLive />
      </Suspense>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-6">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
                Start with the kind of venue
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">
                Five ways to celebrate
              </h2>
            </div>
            <Link
              href="/categories/venues"
              className="hidden items-center gap-1 text-xs font-medium underline-offset-4 hover:underline sm:inline-flex"
            >
              All venues
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {VENUE_TYPES.map((type) => (
              <li key={type.id} className="bg-background">
                <Link
                  href={type.href}
                  className="group flex h-full flex-col justify-between gap-8 p-5 transition-colors hover:bg-muted/60"
                >
                  <div>
                    <p className="font-mono text-[9px] tracking-[0.14em] text-subtle uppercase">
                      {type.capacity}
                    </p>
                    <h3 className="mt-2 font-serif text-xl leading-tight tracking-[-0.015em]">
                      {type.label}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {type.description}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="size-4 text-subtle transition-colors group-hover:text-accent-strong"
                    aria-hidden
                  />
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
              Handpicked this season
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">Venues worth the drive</h2>
          </div>
          <Link
            href="/vendors?category=venues&verified=true"
            className="hidden items-center gap-1 text-xs font-medium underline-offset-4 hover:underline sm:inline-flex"
          >
            All top picks
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="aspect-[4/3]" />
              ))}
            </div>
          }
        >
          <TopPicks />
        </Suspense>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-6">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
                Where the wedding is
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">Find a venue by city</h2>
            </div>
            <Link
              href="/cities"
              className="hidden items-center gap-1 text-xs font-medium underline-offset-4 hover:underline sm:inline-flex"
            >
              All cities
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton key={index} className="h-14 rounded-none" />
                ))}
              </div>
            }
          >
            <CityStrip />
          </Suspense>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6">
        <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
          How it works
        </p>
        <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">Three steps, no phone tag</h2>

        <ol className="mt-8 grid gap-px border border-border bg-border md:grid-cols-3">
          {[
            {
              title: 'Compare',
              body: 'Price per plate, capacity and inclusions as published by the venue. No guesses, no “contact for price”.',
            },
            {
              title: 'Enquire, and unlock',
              body: 'One short form per venue. Sending it reveals their name and contact details.',
            },
            {
              title: 'Track replies',
              body: 'One reference code per enquiry. No account needed to follow it.',
            },
          ].map((step, index) => (
            <li key={step.title} className="bg-background p-6">
              <p className="font-mono text-[10px] tracking-[0.14em] text-accent-strong uppercase">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 font-serif text-xl tracking-[-0.015em]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-border bg-foreground text-background">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center lg:px-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-background/60 uppercase">
              For venues
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em] text-background">
              Publish your price. Get better enquiries.
            </h2>
            <p className="mt-2 max-w-[52ch] text-sm text-background/70">
              List your banquet hall, estate or lawn with real prices and capacity. Visitors arrive
              already knowing what they can spend.
            </p>
          </div>
          <Button asChild variant="accent" size="lg" className="shrink-0">
            <Link href="/partner-with-us">
              List your venue
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
