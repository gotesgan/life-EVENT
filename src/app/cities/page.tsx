import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';

import { Skeleton } from '@/components/shadcn/skeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SiteShell } from '@/components/site/site-shell';
import { listLocations } from '@/server/services/catalog.service';

export const metadata: Metadata = {
  title: 'Cities — wedding and event venues across India',
  description:
    'Browse wedding and event venues by city. Every city page lists the categories that actually have published listings there, with prices and capacity.',
  alternates: { canonical: '/cities' },
};

async function CityDirectory() {
  const cities = await listLocations({ type: 'CITY' });

  if (cities.length === 0) {
    return (
      <div className="border border-border p-10 text-center">
        <p className="font-serif text-2xl">No cities yet</p>
        <p className="mx-auto mt-2 max-w-[52ch] text-sm text-muted-foreground">
          No city has a published listing at the moment. Browse the full directory in the meantime.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {cities.map((city) => (
        <li key={city.id} className="border-r border-b border-border bg-background">
          <Link
            href={`/cities/${city.slug}`}
            className="group flex h-full flex-col justify-between gap-8 p-5 transition-colors hover:bg-muted/60"
          >
            <div>
              <MapPin className="size-4 text-accent-strong" aria-hidden />
              <h2 className="mt-3 font-serif text-xl leading-tight tracking-[-0.015em]">
                {city.name}
              </h2>
              {city.description ? (
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {city.description}
                </p>
              ) : null}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
              See venues
              <ArrowUpRight className="size-3.5" aria-hidden />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function CitiesPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="Where the wedding is"
          title="Find a venue by city"
          description="Each city page lists the categories that actually have published listings there — venues, photographers, caterers and the rest — with the prices the businesses published."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Cities' }]}
        />
        <div className="mt-10">
          <Suspense
            fallback={
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton key={index} className="h-36 rounded-none" />
                ))}
              </div>
            }
          >
            <CityDirectory />
          </Suspense>
        </div>
      </div>
    </SiteShell>
  );
}
