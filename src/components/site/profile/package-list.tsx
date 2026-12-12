import { Check, X } from 'lucide-react';

import type { ListingPackageView } from '@/server/dto/listing.dto';

/**
 * Packages side by side so they can actually be compared.
 *
 * Inclusions and exclusions are separate lists with distinct icons *and*
 * distinct text, so "what is in this package" never depends on colour alone.
 */
export function PackageList({ packages }: { packages: readonly ListingPackageView[] }) {
  if (packages.length === 0) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {packages.map((pack) => (
        <article key={pack.id} className="flex flex-col border border-border bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-serif text-xl tracking-[-0.015em]">{pack.name}</h3>
            {pack.priceLabel ? (
              <span className="font-mono text-sm font-medium">{pack.priceLabel}</span>
            ) : null}
          </div>

          {pack.minGuests || pack.maxGuests ? (
            <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
              {pack.minGuests && pack.maxGuests
                ? `For ${pack.minGuests}–${pack.maxGuests} guests`
                : pack.minGuests
                  ? `From ${pack.minGuests} guests`
                  : `Up to ${pack.maxGuests} guests`}
            </p>
          ) : null}

          {pack.description ? (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pack.description}</p>
          ) : null}

          {pack.inclusions.length > 0 ? (
            <div className="mt-4">
              <p className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                Included
              </p>
              <ul className="mt-1.5 flex flex-col gap-1">
                {pack.inclusions.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-700" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {pack.exclusions.length > 0 ? (
            <div className="mt-4">
              <p className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                Not included
              </p>
              <ul className="mt-1.5 flex flex-col gap-1">
                {pack.exclusions.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <X className="mt-0.5 size-3.5 shrink-0 text-destructive" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
