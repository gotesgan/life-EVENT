import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ImageOff, Lock, Users } from 'lucide-react';

import { Badge } from '@/components/shadcn/badge';
import { listingRef } from '@/lib/public-listing-ref';
import type { ListingCard as ListingCardDto } from '@/server/dto/listing.dto';
import { cn } from '@/lib/utils';

/**
 * A venue card for the new surfaces.
 *
 * One link per card: the whole tile is the target, so there is no nested-link
 * ambiguity and the accessible name is the venue plus its price. The anchor
 * slot follows the same ladder as the Mantine card — published price, then
 * capacity, then the designed "Price on request" state — so a column of cards
 * still reads as a table.
 *
 * The masked state is preserved: a withheld name renders the anonymous
 * stand-in with a lock, and the real name never reaches the payload.
 */
export function VenueCard({
  listing,
  priority = false,
  className,
}: {
  listing: ListingCardDto;
  priority?: boolean;
  className?: string;
}) {
  const href = `/vendors/${listingRef(listing.id)}`;
  const hidden = listing.isNameHidden === true;
  const hasPrice =
    (typeof listing.priceMin === 'number' && listing.priceMin > 0) ||
    (typeof listing.priceMax === 'number' && listing.priceMax > 0);

  const anchor = hasPrice && listing.priceLabel ? listing.priceLabel : listing.capacityLabel;
  const typeLabel = listing.venueType?.name ?? listing.category?.name;
  const meta = [typeLabel, listing.location?.name].filter(Boolean).join(' · ');

  return (
    <Link
      href={href}
      className={cn(
        'group flex h-full flex-col border border-border bg-card transition-colors hover:border-foreground/40',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {listing.cover ? (
          <Image
            src={listing.cover.url}
            alt={listing.cover.alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            unoptimized={listing.cover.url.endsWith('.svg')}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-subtle">
            <ImageOff className="size-6" aria-hidden />
            <span className="font-mono text-[10px] tracking-[0.12em] uppercase">
              {listing.category?.name ?? 'Venue'}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {listing.isVerified ? (
            <Badge variant="outline" className="bg-background">
              Verified
            </Badge>
          ) : null}
          {listing.isFeatured ? <Badge variant="accent">Featured</Badge> : null}
        </div>

        {listing.galleryCount > 1 ? (
          <span className="absolute right-3 bottom-3 bg-background/90 px-2 py-1 font-mono text-[9px] tracking-[0.1em] uppercase">
            {listing.galleryCount} photos
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-xl leading-tight tracking-[-0.015em]">
          {hidden ? (
            <span className="inline-flex items-center gap-1.5">
              <Lock className="size-3.5 shrink-0 text-subtle" aria-hidden />
              {listing.name}
            </span>
          ) : (
            listing.name
          )}
        </h3>

        {meta ? <p className="mt-1 text-xs text-muted-foreground">{meta}</p> : null}

        {listing.tagline ? (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {listing.tagline}
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-border pt-4">
          <div>
            {anchor ? (
              <p className="font-mono text-lg leading-none font-medium">{anchor}</p>
            ) : (
              <p className="font-mono text-sm text-muted-foreground">Price on request</p>
            )}
            <p className="mt-1 font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
              {hasPrice ? 'onwards' : 'capacity'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
            View
            <ArrowUpRight className="size-3.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** A compact capacity line for surfaces that do not need the full card. */
export function VenueCapacity({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
      <Users className="size-3" aria-hidden />
      {label}
    </span>
  );
}
