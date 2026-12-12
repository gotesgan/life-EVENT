import type { ListingServiceView } from '@/server/dto/listing.dto';

/** 90 → "1 hr 30 min"; 45 → "45 min"; 120 → "2 hours". */
function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourLabel = `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  return rest === 0 ? hourLabel : `${hourLabel} ${rest} min`;
}

/**
 * What the business sells, with the price it published for each service.
 *
 * An unpriced service shows no price rather than a placeholder, because the
 * section heading already explains that prices appear when published.
 */
export function ServiceList({ services }: { services: readonly ListingServiceView[] }) {
  if (services.length === 0) return null;

  return (
    <ul className="divide-y divide-border border-y border-border">
      {services.map((service) => (
        <li key={service.id} className="py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-serif text-xl tracking-[-0.015em]">{service.name}</h3>
            {service.priceLabel ? (
              <span className="font-mono text-sm font-medium">{service.priceLabel}</span>
            ) : null}
          </div>

          {service.description ? (
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
              {service.description}
            </p>
          ) : null}

          {service.durationMinutes ? (
            <p className="mt-2 font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
              Typically {formatDuration(service.durationMinutes)}
            </p>
          ) : null}

          {service.includes.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {service.includes.map((item) => (
                <li
                  key={item}
                  className="border border-border bg-muted/50 px-2 py-1 text-xs text-muted-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
