import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Skeleton } from '@/components/shadcn/skeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SiteShell } from '@/components/site/site-shell';
import { listCategories } from '@/server/services/catalog.service';

export const metadata: Metadata = {
  title: 'All wedding and event categories',
  description:
    'Browse every category of wedding and event vendor — venues, photography, planning and decor, catering, beauty, entertainment, invitations and rentals — with the number of published listings in each.',
  alternates: { canonical: '/categories' },
};

function DirectorySkeleton() {
  return (
    <div className="flex flex-col gap-10">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index}>
          <Skeleton className="h-7 w-1/4" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, cardIndex) => (
              <Skeleton key={cardIndex} className="h-28 rounded-none" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

async function CategoryDirectory() {
  const roots = await listCategories();

  if (roots.length === 0) {
    return (
      <div className="border border-border p-10 text-center">
        <p className="font-serif text-2xl">The category list is empty</p>
        <p className="mx-auto mt-2 max-w-[52ch] text-sm text-muted-foreground">
          No categories are active yet. Once an administrator activates one it appears here with its
          published listing count.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/vendors">Browse all listings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      {roots.map((root) => (
        <section key={root.id} id={root.slug}>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-3">
            <div>
              <h2 className="font-serif text-2xl tracking-[-0.02em]">{root.name}</h2>
              {root.shortDescription ? (
                <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">
                  {root.shortDescription}
                </p>
              ) : null}
            </div>
            <Link
              href={`/vendors?category=${encodeURIComponent(root.slug)}`}
              className="inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline"
            >
              {root.listingCount} {root.listingCount === 1 ? 'listing' : 'listings'}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          {root.children.length > 0 ? (
            <ul className="mt-4 grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
              {root.children.map((child) => (
                <li key={child.id} className="border-r border-b border-border bg-background">
                  <Link
                    href={`/categories/${child.slug}`}
                    className="group flex h-full flex-col justify-between gap-6 p-5 transition-colors hover:bg-muted/60"
                  >
                    <div>
                      <h3 className="font-serif text-lg leading-tight tracking-[-0.015em]">
                        {child.name}
                      </h3>
                      {child.shortDescription ? (
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {child.shortDescription}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
                        {child.listingCount} {child.listingCount === 1 ? 'listing' : 'listings'}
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
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              This category has no subcategories. Browse its{' '}
              <Link
                href={`/vendors?category=${encodeURIComponent(root.slug)}`}
                className="underline underline-offset-4"
              >
                published listings
              </Link>{' '}
              instead.
            </p>
          )}
        </section>
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="The catalogue"
          title="Every category, with real counts"
          description="Each count is the number of published businesses in that category and everything beneath it. Counts come from the catalogue, not from marketing copy."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Categories' }]}
        />
        <div className="mt-10">
          <Suspense fallback={<DirectorySkeleton />}>
            <CategoryDirectory />
          </Suspense>
        </div>
      </div>
    </SiteShell>
  );
}
