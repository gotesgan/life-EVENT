import Link from 'next/link';

import { Button } from '@/components/shadcn/button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { VenueCard } from '@/components/site/venue-card';
import { searchQuerySchema } from '@/lib/validation/search';
import { getRevealedSlugs, publicListingCards } from '@/lib/listing-privacy';
import { searchPublicListings } from '@/server/services/search.service';

/**
 * "More in this category", read from the same search service the results page
 * uses — so the recommendations obey publication status, and the cards are the
 * identical category-aware cards.
 *
 * Server Component: it calls the service directly. The caller wraps it in a
 * `<Suspense>` boundary, because it reads the database.
 */
export async function RelatedListings({
  categorySlug,
  categoryName,
  excludeSlug,
  limit = 3,
}: {
  categorySlug: string;
  categoryName: string;
  /** The profile being viewed, so it is never recommended beside itself. */
  excludeSlug: string;
  limit?: number;
}) {
  const query = searchQuerySchema.parse({
    category: categorySlug,
    page: 1,
    pageSize: Math.min(limit + 1, 8),
    sort: 'recommended',
  });

  const result = await searchPublicListings({ query, rawParams: {}, basePath: '/vendors' });
  const revealed = await getRevealedSlugs();
  // Filter on the real slug *before* masking: a masked card carries an opaque
  // reference in `slug`, which would never match `excludeSlug`.
  const cards = publicListingCards(
    result.cards.filter((card) => card.slug !== excludeSlug),
    revealed,
  ).slice(0, limit);

  if (cards.length === 0) return null;

  return (
    <section aria-labelledby="related-listings">
      <SectionHeading
        id="related-listings"
        title={`More in ${categoryName}`}
        action={
          <Button asChild variant="outline" size="sm">
            <Link href={`/vendors?category=${encodeURIComponent(categorySlug)}`}>
              See all {categoryName.toLowerCase()}
            </Link>
          </Button>
        }
      />
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((listing) => (
          <li key={listing.id}>
            <VenueCard listing={listing} />
          </li>
        ))}
      </ul>
    </section>
  );
}
