import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui';
import { SiteShell } from '@/components/site/site-shell';
import { TEAM_MEMBERS } from '@/lib/team';

export const metadata: Metadata = {
  title: 'Meet our team',
  description: 'Meet the team behind Life Events.',
  alternates: { canonical: '/team' },
};

export default function TeamPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1200px] px-4 py-12 lg:px-6">
        <header className="max-w-[52ch]">
          <p className="font-mono text-[10px] tracking-[0.16em] text-accent-strong uppercase">
            The team
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.03em]">
            Meet our team
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            The people who run the catalogue, check the listings and answer the enquiries.
          </p>
        </header>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_MEMBERS.map((member, index) => (
            <li key={member.slug}>
              <figure className="border border-border bg-card">
                <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                  <Image
                    src={member.image.src}
                    alt={member.image.alt}
                    fill
                    priority={index === 0}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="p-5">
                  <h2 className="font-serif text-xl leading-tight tracking-[-0.015em]">
                    {member.name}
                  </h2>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
                    {member.role}
                  </p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <section
          aria-labelledby="work-with-us-heading"
          className="mt-16 flex flex-col items-start justify-between gap-6 border border-border bg-muted/40 p-8 sm:flex-row sm:items-center"
        >
          <h2
            id="work-with-us-heading"
            className="max-w-[24ch] font-serif text-3xl leading-tight tracking-[-0.02em]"
          >
            If you run an event business, we should talk.
          </h2>

          <div className="flex flex-wrap gap-2">
            <Button asChild size="md">
              <Link href="/partner-with-us">List your business</Link>
            </Button>
            <Button asChild variant="secondary" size="md">
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
