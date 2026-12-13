import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Users } from 'lucide-react';

import { Badge } from '@/components/shadcn/badge';
import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { Separator } from '@/components/shadcn/separator';
import { Reveal } from '@/components/motion/reveal';
import { TextEffect } from '@/components/motion/text-effect';
import { SiteHeader } from '@/components/site/site-header';
import { VENUE_TYPES } from '@/components/site/navigation';

export const metadata: Metadata = {
  title: 'Design system preview',
  robots: { index: false, follow: false },
};

const FEATURED = [
  {
    name: 'The Grand Chandelier',
    type: 'Banquet hall',
    city: 'Koregaon Park, Pune',
    capacity: '200–800 guests',
    price: '₹1,450',
    image: '/media/venues/052113b3968e8d89/v-052113b3968e8d89-01.jpg',
    badge: 'Verified',
  },
  {
    name: 'Aravalli Estate',
    type: 'Destination wedding',
    city: 'Jaipur',
    capacity: '80–300 guests',
    price: '₹3,200',
    image: '/media/venues/279106e49a826634/v-279106e49a826634-01.jpg',
    badge: 'Destination',
  },
  {
    name: 'The Marble Foyer',
    type: 'Hotel & resort',
    city: 'New Delhi',
    capacity: '300–1,200 guests',
    price: '₹2,100',
    image: '/media/venues/a45ac1dae772d70b/v-a45ac1dae772d70b-01.jpg',
    badge: 'Hotel',
  },
] as const;

/**
 * The design-system gallery.
 *
 * A real page on the new stack — Tailwind tokens, shadcn primitives, motion —
 * so the direction can be reviewed in the browser before any live route is
 * migrated. It is `noindex` and deliberately not linked from the product.
 */
export default function DesignPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteHeader />

      <main>
        {/* Hero ------------------------------------------------------------ */}
        <section className="mx-auto grid max-w-[1440px] items-end gap-10 px-4 pt-12 pb-16 lg:grid-cols-[1fr_560px] lg:gap-16 lg:px-6 lg:pt-20">
          <div>
            <Reveal>
              <p className="font-mono text-[11px] tracking-[0.16em] text-accent-strong uppercase">
                1,240 venues · 18 cities · updated weekly
              </p>
            </Reveal>

            <TextEffect
              as="h1"
              className="mt-5 font-serif text-[clamp(2.75rem,6vw,4.5rem)] leading-[0.98] font-normal tracking-[-0.035em]"
              delay={0.05}
            >
              Find the venue. See the price.
            </TextEffect>

            <Reveal delay={0.15}>
              <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-muted-foreground">
                Banquet halls, destination estates and open lawns across India — with the price per
                plate printed on the page, not hidden behind a phone call.
              </p>
            </Reveal>

            <Reveal delay={0.22}>
              <div className="mt-8 flex flex-wrap items-end gap-8">
                <Stat value="1,240" label="Venues" />
                <Stat value="18" label="Cities" />
                <Stat value="₹980" label="From / plate" />
              </div>
            </Reveal>

            <Reveal delay={0.28}>
              <form className="mt-8 flex max-w-[640px] flex-col border border-foreground sm:flex-row">
                <div className="flex-1 border-b border-border px-4 py-2.5 sm:border-r sm:border-b-0">
                  <Label
                    htmlFor="venue-type"
                    className="font-mono text-[9px] tracking-[0.14em] text-subtle uppercase"
                  >
                    Venue type
                  </Label>
                  <select
                    id="venue-type"
                    className="mt-1 w-full bg-transparent text-sm font-medium outline-none"
                    defaultValue="banquet-halls"
                  >
                    {VENUE_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 border-b border-border px-4 py-2.5 sm:border-r sm:border-b-0">
                  <Label
                    htmlFor="city"
                    className="font-mono text-[9px] tracking-[0.14em] text-subtle uppercase"
                  >
                    City
                  </Label>
                  <select
                    id="city"
                    className="mt-1 w-full bg-transparent text-sm font-medium outline-none"
                    defaultValue="pune"
                  >
                    <option value="pune">Pune</option>
                    <option value="mumbai">Mumbai</option>
                    <option value="jaipur">Jaipur</option>
                    <option value="new-delhi">New Delhi</option>
                  </select>
                </div>
                <div className="flex-1 border-b border-border px-4 py-2.5 sm:border-r sm:border-b-0">
                  <Label
                    htmlFor="guests"
                    className="font-mono text-[9px] tracking-[0.14em] text-subtle uppercase"
                  >
                    Guests
                  </Label>
                  <Input
                    id="guests"
                    inputMode="numeric"
                    defaultValue="400"
                    className="mt-1 h-auto border-0 p-0 text-sm font-medium focus-visible:ring-0"
                  />
                </div>
                <Button type="submit" variant="accent" className="h-auto rounded-none px-6 py-4">
                  Search
                </Button>
              </form>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden bg-muted">
              <Image
                src="/media/venues/052113b3968e8d89/v-052113b3968e8d89-01.jpg"
                alt="A banquet hall with chandeliers and a red carpet aisle"
                fill
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
              <div className="absolute bottom-4 left-4 flex items-center gap-4 bg-background px-4 py-3">
                <span className="font-mono text-base font-medium">₹1,450</span>
                <span className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                  per plate
                  <br />
                  The Grand Chandelier
                </span>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Venue types ----------------------------------------------------- */}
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
                      className="size-4 text-subtle transition-colors group-hover:text-accent"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Featured -------------------------------------------------------- */}
        <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-6">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
                Handpicked this season
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">
                Venues worth the drive
              </h2>
            </div>
            <Link
              href="/vendors?verified=true"
              className="hidden items-center gap-1 text-xs font-medium underline-offset-4 hover:underline sm:inline-flex"
            >
              All top picks
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED.map((venue, index) => (
              <Reveal as="li" key={venue.name} delay={index * 0.06}>
                <article className="group flex h-full flex-col border border-border bg-card">
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <Image
                      src={venue.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                    />
                    <Badge variant="outline" className="absolute top-3 left-3 bg-background">
                      {venue.badge}
                    </Badge>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-serif text-xl leading-tight tracking-[-0.015em]">
                      {venue.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {venue.type} · {venue.city}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5" aria-hidden />
                        {venue.capacity}
                      </span>
                    </div>
                    <div className="mt-auto flex items-baseline justify-between border-t border-border pt-4">
                      <span className="font-mono text-lg font-medium">{venue.price}</span>
                      <span className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                        per plate
                      </span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Primitives ------------------------------------------------------ */}
        <section className="border-t border-border bg-muted/40">
          <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
              Primitives
            </p>
            <h2 className="mt-2 font-serif text-3xl tracking-[-0.02em]">The kit</h2>

            <div className="mt-8 grid gap-10 lg:grid-cols-3">
              <div>
                <p className="mb-3 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                  Buttons
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button>Primary</Button>
                  <Button variant="accent">Enquire</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="link">Link</Button>
                  <Button variant="destructive">Delete</Button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button size="sm">Small</Button>
                  <Button size="lg">Large</Button>
                  <Button size="icon" aria-label="Search">
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>

              <div>
                <p className="mb-3 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                  Badges &amp; fields
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge>Default</Badge>
                  <Badge variant="accent">Featured</Badge>
                  <Badge variant="outline">Verified</Badge>
                  <Badge variant="muted">Draft</Badge>
                  <Badge variant="success">Live</Badge>
                  <Badge variant="warning">Pending</Badge>
                </div>
                <div className="mt-4 space-y-2">
                  <Label htmlFor="demo-email">Email</Label>
                  <Input id="demo-email" type="email" placeholder="you@example.com" />
                </div>
              </div>

              <div>
                <p className="mb-3 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
                  Type
                </p>
                <p className="font-serif text-4xl leading-none tracking-[-0.03em]">Fraunces</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Geist for interface text, at 14–16px.
                </p>
                <p className="mt-3 font-mono text-sm">₹1,450 · 200–800 · PUNE</p>
                <Separator className="my-4" />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Mono is reserved for numbers, capacities and labels — the things a visitor
                  compares across cards.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-6">
          <p>Design preview — not linked from the product.</p>
          <p className="font-mono text-[10px] tracking-[0.12em] uppercase">
            Tailwind v4 · shadcn · motion
          </p>
        </div>
      </footer>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-mono text-2xl leading-none font-medium tracking-[-0.03em]">{value}</p>
      <p className="mt-1 font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">{label}</p>
    </div>
  );
}
