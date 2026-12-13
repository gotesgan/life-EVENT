import Link from 'next/link';

import { Button } from '@/components/ui';
import { PageHeader } from '@/components/ui/PageHeader';
import { Prose } from '@/components/ui/Prose';
import { SiteShell } from '@/components/site/site-shell';

/**
 * 404 surface.
 *
 * Next injects `robots: noindex` for this route automatically, so it is not
 * given a `metadata` export. The useful thing a lost visitor needs is a way back
 * into the catalogue, not an apology, so both routes out are real links.
 */
export default function NotFound() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-16 lg:px-6">
        <PageHeader
          eyebrow="404"
          title="We could not find that page"
          description="The address may be mistyped, or the page may have moved or been removed. Nothing is broken on your side."
        />

        <div className="mt-8 border border-border bg-muted/40 p-6">
          <Prose>
            <p>
              The quickest way back is to browse the catalogue. Every category page lists its
              subcategories with real listing counts, and the vendor list can be narrowed by city,
              budget and guest count.
            </p>

            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link href="/">Go to the homepage</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/categories">Browse categories</Link>
              </Button>
            </div>

            <p>
              Looking for something specific? <Link href="/vendors">Search every vendor</Link>, or{' '}
              <Link href="/track">track an enquiry</Link> with its reference code.
            </p>
          </Prose>
        </div>
      </div>
    </SiteShell>
  );
}
