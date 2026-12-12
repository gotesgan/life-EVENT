import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, MapPin } from 'lucide-react';

import { Badge } from '@/components/shadcn/badge';
import { Skeleton } from '@/components/shadcn/skeleton';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EnquiryDialog } from '@/components/site/enquiry/enquiry-dialog';
import { SiteShell } from '@/components/site/site-shell';
import { AmenityList } from '@/components/site/profile/amenity-list';
import { AttributeList } from '@/components/site/profile/attribute-list';
import { ContactCard } from '@/components/site/profile/contact-card';
import { ProfileFacts, type ListingFact } from '@/components/site/profile/facts';
import { ProfileGallery } from '@/components/site/profile/gallery';
import { ProfileJumpNav, type JumpNavItem } from '@/components/site/profile/jump-nav';
import { PackageList } from '@/components/site/profile/package-list';
import { RelatedListings } from '@/components/site/profile/related-listings';
import { ServiceList } from '@/components/site/profile/service-list';
import { SpaceList } from '@/components/site/profile/space-list';
import { getAppUrl } from '@/lib/env';
import { NotFoundError } from '@/lib/errors';
import {
  getRevealedSlugs,
  isListingRevealed,
  maskedListingName,
  publicListingDetail,
} from '@/lib/listing-privacy';
import { listingRef } from '@/lib/public-listing-ref';
import type { ListingDetail } from '@/server/dto/listing.dto';
import { listEventTypes } from '@/server/services/catalog.service';
import { getPublicListingBySlug } from '@/server/services/listing.service';

interface ListingPageProps {
  params: Promise<{ slug: string }>;
}

/** Absolute URL for an OG image; seeded media are root-relative paths. */
function absoluteMediaUrl(url: string): string {
  return /^https?:\/\//.test(url) ? url : `${getAppUrl()}${url}`;
}

export async function generateMetadata({ params }: ListingPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const listing = await getPublicListingBySlug(slug);

    /*
     * Metadata is always written against the anonymous identity, even for a
     * visitor who has already enquired. A page title, an OG card or a canonical
     * URL is a permanent, crawlable artefact; writing the trading name into it
     * would leak the name to everyone the link is ever shared with.
     */
    const anonymousName = maskedListingName(listing);
    const title = `${anonymousName} — prices, capacity and facilities`;
    const description = `${anonymousName}. ${
      listing.primaryCategory
        ? `A ${listing.primaryCategory.name.toLowerCase()} listing`
        : 'A listing'
    } on Life Events with published prices${
      listing.location ? ` in ${listing.location.name}` : ''
    }. Send an enquiry to see the business name and contact details.`;

    const cover = listing.gallery[0];
    const ogImage =
      cover && !cover.url.endsWith('.svg')
        ? { url: absoluteMediaUrl(cover.url), alt: anonymousName }
        : null;

    const publicPath = `/vendors/${listingRef(listing.id)}`;

    return {
      title,
      description,
      alternates: { canonical: publicPath },
      openGraph: {
        type: 'website',
        title,
        description,
        url: `${getAppUrl()}${publicPath}`,
        images: ogImage ? [ogImage] : undefined,
      },
    };
  } catch {
    return {
      title: 'Business not found',
      robots: { index: false, follow: false },
    };
  }
}

/** Extras the profile can state without reading an attribute binding. */
function factExtras(listing: ListingDetail): ListingFact[] {
  const extras: ListingFact[] = [];
  if (listing.capacityLabel) extras.push({ label: 'Capacity', value: listing.capacityLabel });
  if (listing.eventTypes.length > 0) {
    extras.push({
      label: 'Events',
      value: listing.eventTypes.map((eventType) => eventType.name).join(', '),
    });
  }
  return extras;
}

function jumpItemsFor(listing: ListingDetail): JumpNavItem[] {
  const items: JumpNavItem[] = [{ id: 'photos', label: 'Photos' }];
  if (listing.description || listing.about) items.push({ id: 'about', label: 'About' });
  if (listing.services.length > 0) items.push({ id: 'services', label: 'Services' });
  if (listing.packages.length > 0) items.push({ id: 'packages', label: 'Packages' });
  if (listing.spaces.length > 0) items.push({ id: 'spaces', label: 'Spaces' });
  if (listing.amenities.length > 0) items.push({ id: 'facilities', label: 'Facilities' });
  if (listing.attributeGroups.some((group) => group.attributes.length > 0)) {
    items.push({ id: 'details', label: 'Details' });
  }
  items.push({ id: 'enquiry', label: 'Enquire' });
  return items;
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-4 w-64" />
      <Skeleton className="aspect-[16/9] w-full rounded-none" />
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

async function ListingProfile({ slug }: { slug: string }) {
  let listing: ListingDetail;
  try {
    listing = await getPublicListingBySlug(slug);
  } catch (error) {
    // An unknown slug, a draft or an archived listing are all the same 404: a
    // guessed slug must not reveal that a draft exists.
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  // The reveal cookie decides whether this request may see the trading name.
  // Everything downstream reads the masked projection, so the real name is
  // never rendered — and never serialised — for an unrevealed visitor.
  const revealed = await getRevealedSlugs();
  const identityHidden = !isListingRevealed(revealed, listing);
  // Captured before masking: the masked projection replaces `slug` with the
  // opaque public reference, and the related rail must still exclude this row.
  const realSlug = listing.slug;
  const eventTypes = await listEventTypes();
  listing = publicListingDetail(listing, revealed);

  const category = listing.primaryCategory;
  const isVerified = listing.verificationStatus === 'VERIFIED';
  const publicReference = listingRef(listing.id);

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
          <li>
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
          </li>
          {category ? (
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="text-border">
                /
              </span>
              <Link
                href={`/vendors?category=${encodeURIComponent(category.slug)}`}
                className="transition-colors hover:text-foreground"
              >
                {category.name}
              </Link>
            </li>
          ) : null}
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="text-border">
              /
            </span>
            <span aria-current="page" className="text-muted-foreground">
              {listing.name}
            </span>
          </li>
        </ol>
      </nav>

      <section id="photos" aria-label={`Photographs of ${listing.name}`} className="mt-5">
        <ProfileGallery gallery={listing.gallery} name={listing.name} />
      </section>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {category ? (
                <Link
                  href={`/vendors?category=${encodeURIComponent(category.slug)}`}
                  className="font-mono text-[10px] tracking-[0.14em] text-accent-strong uppercase underline-offset-4 hover:underline"
                >
                  {category.name}
                </Link>
              ) : null}
              {isVerified ? (
                <Badge variant="outline" className="gap-1">
                  <BadgeCheck className="size-3" aria-hidden />
                  Verified
                </Badge>
              ) : null}
              {listing.isFeatured ? <Badge variant="accent">Featured</Badge> : null}
            </div>

            <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] tracking-[-0.03em]">
              {listing.name}
            </h1>

            {listing.location ? (
              <Link
                href={`/vendors?location=${encodeURIComponent(listing.location.slug)}`}
                className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                <MapPin className="size-3.5" aria-hidden />
                {listing.location.name}
              </Link>
            ) : null}

            {listing.tagline ? (
              <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
                {listing.tagline}
              </p>
            ) : null}
          </header>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-y border-border py-5">
            <div>
              <p className="font-mono text-2xl leading-none font-medium tracking-[-0.02em]">
                {listing.priceLabel ?? 'Price on request'}
              </p>
              <p className="mt-2 max-w-[52ch] text-xs leading-relaxed text-muted-foreground">
                {listing.priceLabel
                  ? 'The price this business published. Anything not shown here has not been published.'
                  : 'This business has not published a price, so we show no number rather than guessing.'}
              </p>
            </div>

            <EnquiryDialog
              listingRef={publicReference}
              hidden={identityHidden}
              eventTypeOptions={eventTypes.map((eventType) => ({
                value: eventType.slug,
                label: eventType.name,
              }))}
              triggerLabel="Send an enquiry"
              triggerSize="lg"
              title="Send an enquiry"
            />
          </div>

          <div className="mt-6">
            <ProfileFacts groups={listing.attributeGroups} extras={factExtras(listing)} />
          </div>

          <div className="mt-6">
            <ProfileJumpNav items={jumpItemsFor(listing)} />
          </div>

          {listing.description || listing.about ? (
            <section id="about" className="mt-10">
              <SectionHeading title="About this business" />
              <div className="mt-4 flex max-w-[72ch] flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
                {listing.description ? <p>{listing.description}</p> : null}
                {listing.about ? <p>{listing.about}</p> : null}
              </div>
            </section>
          ) : null}

          {listing.services.length > 0 ? (
            <section id="services" className="mt-10">
              <SectionHeading
                title="Services"
                description="What this business sells, with the price it published for each service."
              />
              <div className="mt-4">
                <ServiceList services={listing.services} />
              </div>
            </section>
          ) : null}

          {listing.packages.length > 0 ? (
            <section id="packages" className="mt-10">
              <SectionHeading
                title="Packages"
                description="Each package lists what it includes and, just as importantly, what it does not."
              />
              <div className="mt-4">
                <PackageList packages={listing.packages} />
              </div>
            </section>
          ) : null}

          {listing.spaces.length > 0 ? (
            <section id="spaces" className="mt-10">
              <SectionHeading
                title="Spaces at this venue"
                description="Named halls and lawns, with the capacity each one actually holds."
              />
              <div className="mt-4">
                <SpaceList spaces={listing.spaces} />
              </div>
            </section>
          ) : null}

          {listing.amenities.length > 0 ? (
            <section id="facilities" className="mt-10">
              <SectionHeading title="Facilities" />
              <div className="mt-4">
                <AmenityList amenities={listing.amenities} />
              </div>
            </section>
          ) : null}

          {listing.attributeGroups.some((group) => group.attributes.length > 0) ? (
            <section id="details" className="mt-10">
              <SectionHeading
                title="Details"
                description="Everything this business has recorded. Blank fields are omitted rather than filled in."
              />
              <div className="mt-4">
                <AttributeList groups={listing.attributeGroups} />
              </div>
            </section>
          ) : null}
        </div>

        <aside
          id="enquiry"
          aria-label={`Enquire about ${listing.name}`}
          className="lg:sticky lg:top-[calc(var(--site-header-height)+1rem)] lg:self-start"
        >
          <ContactCard
            contact={listing.contact}
            listingName={listing.name}
            hidden={identityHidden}
            footnote="Businesses typically reply within two working days."
          />
          <div className="mt-3">
            <EnquiryDialog
              listingRef={publicReference}
              hidden={identityHidden}
              eventTypeOptions={eventTypes.map((eventType) => ({
                value: eventType.slug,
                label: eventType.name,
              }))}
              triggerLabel="Send an enquiry"
              triggerFullWidth
              title="Send an enquiry"
            />
          </div>
        </aside>
      </div>

      {category ? (
        <div className="mt-16 border-t border-border pt-10">
          <Suspense
            fallback={
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="aspect-[4/3] rounded-none" />
                ))}
              </div>
            }
          >
            <RelatedListings
              categorySlug={category.slug}
              categoryName={category.name}
              excludeSlug={realSlug}
            />
          </Suspense>
        </div>
      ) : null}
    </>
  );
}

export default function VendorProfilePage({ params }: ListingPageProps) {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-6">
        <Suspense fallback={<ProfileSkeleton />}>
          <ListingProfileRoute params={params} />
        </Suspense>
      </div>
    </SiteShell>
  );
}

/**
 * `params` is awaited inside the Suspense boundary: under `cacheComponents`,
 * reading URL data in the page component itself makes the shell non-instant and
 * fails the dev overlay with `instant-shell-url-data`.
 */
async function ListingProfileRoute({ params }: ListingPageProps) {
  const { slug } = await params;
  return <ListingProfile slug={slug} />;
}
