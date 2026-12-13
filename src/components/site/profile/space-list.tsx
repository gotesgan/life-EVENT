import type { ListingSpaceView } from '@/server/dto/listing.dto';

/** Area is not money, so it gets a plain Indian-grouped number, not `₹`. */
const areaFormat = new Intl.NumberFormat('en-IN');

/**
 * Named venue spaces.
 *
 * Indian venues rent named halls, and a flat listing produces wrong enquiries —
 * so each space carries its own seated/standing capacity, floor area and layout
 * options rather than being folded into one venue-level number.
 */
export function SpaceList({ spaces }: { spaces: readonly ListingSpaceView[] }) {
  if (spaces.length === 0) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {spaces.map((space) => (
        <article key={space.id} className="border border-border bg-card p-5">
          <h3 className="font-serif text-xl tracking-[-0.015em]">{space.name}</h3>

          {space.isIndoor || space.isOutdoor ? (
            <div className="mt-2 flex gap-1.5">
              {space.isIndoor ? (
                <span className="border border-border px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] uppercase">
                  Indoor
                </span>
              ) : null}
              {space.isOutdoor ? (
                <span className="border border-border px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] uppercase">
                  Outdoor
                </span>
              ) : null}
            </div>
          ) : null}

          <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-border py-3">
            {space.capacitySeated ? (
              <div>
                <dt className="font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
                  Seated
                </dt>
                <dd className="mt-0.5 font-mono text-sm">{space.capacitySeated}</dd>
              </div>
            ) : null}
            {space.capacityStanding ? (
              <div>
                <dt className="font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
                  Standing
                </dt>
                <dd className="mt-0.5 font-mono text-sm">{space.capacityStanding}</dd>
              </div>
            ) : null}
            {space.areaSqft ? (
              <div>
                <dt className="font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
                  Area
                </dt>
                <dd className="mt-0.5 font-mono text-sm">
                  {areaFormat.format(space.areaSqft)} sq ft
                </dd>
              </div>
            ) : null}
          </dl>

          {space.description ? (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {space.description}
            </p>
          ) : null}

          {space.layoutOptions.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {space.layoutOptions.map((layout) => (
                <li
                  key={layout}
                  className="border border-border bg-muted/50 px-2 py-1 text-xs text-muted-foreground"
                >
                  {layout}
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
    </div>
  );
}
