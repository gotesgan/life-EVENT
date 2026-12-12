import type { ListingAttributeGroupView } from '@/server/dto/listing.dto';

export interface ListingFact {
  label: string;
  value: string;
}

/**
 * The at-a-glance fact strip near the top of a profile.
 *
 * It reads only attributes the business actually recorded: there are no "not
 * specified" filler rows and no invented values. Each label is a real `<dt>` so
 * the pair is announced together by assistive technology.
 */
export function ProfileFacts({
  groups,
  extras = [],
  max = 8,
}: {
  groups: readonly ListingAttributeGroupView[];
  extras?: readonly ListingFact[];
  max?: number;
}) {
  const attributes: ListingFact[] = groups.flatMap((group) =>
    group.attributes.map((attribute) => ({
      label: attribute.label,
      value: attribute.value,
    })),
  );

  const facts = [...extras, ...attributes].slice(0, max);
  if (facts.length === 0) return null;

  return (
    <dl className="grid grid-cols-2 border-t border-l border-border sm:grid-cols-3 lg:grid-cols-4">
      {facts.map((fact, index) => (
        <div key={`${fact.label}-${index}`} className="border-r border-b border-border px-4 py-3">
          <dt className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
            {fact.label}
          </dt>
          <dd className="mt-1 text-sm font-medium">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
