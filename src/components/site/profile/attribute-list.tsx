import type { ListingAttributeGroupView } from '@/server/dto/listing.dto';

/**
 * The full attribute list, as label/value rows.
 *
 * Rendered from real listing data only — a row exists because the business (or
 * an administrator) recorded that attribute, so there are no "not specified"
 * filler rows and no invented values. Values are pre-formatted by the DTO, so a
 * date or an option label cannot be rendered two different ways in two places.
 */
export function AttributeList({ groups }: { groups: readonly ListingAttributeGroupView[] }) {
  const populated = groups.filter((group) => group.attributes.length > 0);
  if (populated.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      {populated.map((group, index) => (
        <div key={group.groupLabel ?? `group-${index}`}>
          {group.groupLabel ? (
            <h3 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
              {group.groupLabel}
            </h3>
          ) : null}

          <dl className="divide-y divide-border border-y border-border">
            {group.attributes.map((attribute) => (
              <div key={attribute.code} className="grid gap-1 py-2.5 sm:grid-cols-[220px_1fr]">
                <dt className="text-xs text-muted-foreground">{attribute.label}</dt>
                <dd className="text-sm">{attribute.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
