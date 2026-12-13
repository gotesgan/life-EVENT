import {
  Clock,
  MessageSquare,
  Pencil,
  RefreshCw,
  Send,
  Share2,
  X,
  type LucideIcon,
} from 'lucide-react';

import { Badge } from '@/components/shadcn/badge';
import { formatDateTime } from '@/lib/format';
import type { CustomerTimelineEntry } from '@/server/dto/enquiry.dto';
import { cn } from '@/lib/utils';

/**
 * Human labels for the activity types a customer can see.
 *
 * The DTO already filters to `isCustomerVisible` rows, so an unmapped type can
 * only be a new customer-visible activity — it falls back to a readable form of
 * the raw code rather than showing the code itself.
 */
const TYPE_LABELS: Record<string, string> = {
  CREATED: 'Enquiry received',
  STATUS_CHANGED: 'Progress updated',
  CONTACT_DISCLOSED: 'Contact details shared',
  PROVIDER_RESPONSE_RECORDED: 'Reply recorded',
  CUSTOMER_UPDATED: 'Enquiry updated',
  CANCELLED_BY_CUSTOMER: 'Cancelled by you',
};

/**
 * A glyph per activity type.
 *
 * Order is the meaning in this list, so the icon is not decoration — it is what
 * makes a row scannable without reading it, and it gives the entry a second
 * channel beside its tone (WCAG 1.4.1).
 */
const TYPE_ICONS: Record<string, LucideIcon> = {
  CREATED: Send,
  STATUS_CHANGED: RefreshCw,
  CONTACT_DISCLOSED: Share2,
  PROVIDER_RESPONSE_RECORDED: MessageSquare,
  CUSTOMER_UPDATED: Pencil,
  CANCELLED_BY_CUSTOMER: X,
};

function typeLabel(type: string): string {
  const known = TYPE_LABELS[type];
  if (known) return known;
  const words = type.replace(/_/g, ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * The customer-visible history of one enquiry.
 *
 * Plain semantic `<ol>` markup rather than a stepper: the order is the meaning,
 * so the list element carries it, and there is no interactive state to trap
 * focus in. The most recent entry is the enquiry's current position, so it is
 * the only one drawn solid and the only one labelled "Latest".
 */
export function EnquiryStatusTimeline({ entries }: { entries: readonly CustomerTimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Nothing has been recorded on this enquiry yet. Updates appear here as the businesses
        respond.
      </p>
    );
  }

  const lastIndex = entries.length - 1;

  return (
    <ol className="relative flex flex-col gap-5 border-l border-border pl-6">
      {entries.map((entry, index) => {
        const isLatest = index === lastIndex;
        const Icon = TYPE_ICONS[entry.type] ?? Clock;

        return (
          <li key={entry.id} className="relative">
            <span
              aria-hidden
              className={cn(
                'absolute top-0 -left-[31px] flex size-5 items-center justify-center rounded-full border',
                isLatest
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-background text-muted-foreground',
              )}
            >
              <Icon className="size-3" />
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{typeLabel(entry.type)}</span>
              {entry.listingName ? (
                <span className="text-xs text-muted-foreground">{entry.listingName}</span>
              ) : null}
              {isLatest ? <Badge variant="outline">Latest</Badge> : null}
            </div>

            {entry.message ? (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{entry.message}</p>
            ) : null}

            <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-subtle">
              <time dateTime={entry.at.toISOString()}>{formatDateTime(entry.at)}</time>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
