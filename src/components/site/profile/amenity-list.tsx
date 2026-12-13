import { Check } from 'lucide-react';

/**
 * Amenities grouped by their own `groupLabel`.
 *
 * Commercial badges deliberately have no home here: the research found
 * "Assured"-style ribbons sitting between "Parking" and "Power backup", which
 * devalues the real facilities beside them.
 */
export function AmenityList({
  amenities,
  ungroupedLabel = 'Facilities',
}: {
  amenities: ReadonlyArray<{ code: string; label: string; groupLabel: string | null }>;
  ungroupedLabel?: string;
}) {
  if (amenities.length === 0) return null;

  const groups = new Map<string, Array<{ code: string; label: string }>>();
  for (const amenity of amenities) {
    const key = amenity.groupLabel ?? ungroupedLabel;
    const bucket = groups.get(key) ?? [];
    bucket.push({ code: amenity.code, label: amenity.label });
    groups.set(key, bucket);
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[...groups.entries()].map(([label, items]) => (
        <div key={label}>
          <h3 className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">{label}</h3>
          <ul className="mt-2 flex flex-col gap-1.5">
            {items.map((item) => (
              <li key={item.code} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-3.5 shrink-0 text-accent-strong" aria-hidden />
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
