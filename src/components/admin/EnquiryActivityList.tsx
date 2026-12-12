import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDateTime } from '@/lib/format';
import type { AdminEnquiryDetail } from '@/server/dto/enquiry.dto';
import { ENQUIRY_ACTIVITY_LABELS, ENQUIRY_LABELS, labelFor } from './status';
import { cn } from '@/lib/utils';

export interface EnquiryActivityListProps {
  activities: AdminEnquiryDetail['activities'];
}

/**
 * The lead's full history.
 *
 * Customer-visible and internal entries are distinguished by more than colour:
 * the visible ones carry a labelled badge and a left rule in the success tone,
 * so the two are still separable in a monochrome screenshot or to a
 * colour-blind reader. This is a deliberate presentation of the
 * `isCustomerVisible` flag and never a re-derivation of it.
 */
export function EnquiryActivityList({ activities }: EnquiryActivityListProps) {
  if (activities.length === 0) {
    return <p className="text-sm text-muted-foreground">No activity recorded yet.</p>;
  }

  return (
    <ol className="flex flex-col gap-4">
      {activities.map((activity) => (
        <li
          key={activity.id}
          className={cn(
            'border-l-2 pl-3',
            activity.isCustomerVisible ? 'border-emerald-500' : 'border-border',
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            {/*
              The badge names the audience in words. The leading rule and the
              tone are the second and third channels, so this still reads
              correctly for a colour-blind administrator and in a greyscale
              screenshot.
            */}
            <StatusBadge tone={activity.isCustomerVisible ? 'success' : 'neutral'} size="sm" dot>
              {activity.isCustomerVisible ? 'Customer visible' : 'Internal only'}
            </StatusBadge>
            <span className="text-xs font-medium">
              {labelFor(ENQUIRY_ACTIVITY_LABELS, activity.type)}
            </span>
            <span
              className="font-mono text-[10px] text-subtle"
              title={formatDateTime(activity.at) ?? undefined}
            >
              {formatDateTime(activity.at) ?? '—'}
            </span>
            <span className="text-xs text-muted-foreground">
              · {activity.actorName ?? 'System'}
            </span>
            {activity.listingName ? (
              <span className="text-xs text-muted-foreground" title={activity.listingName}>
                · {activity.listingName}
              </span>
            ) : null}
          </div>

          {activity.fromStatus || activity.toStatus ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {labelFor(ENQUIRY_LABELS, activity.fromStatus)} →{' '}
              {labelFor(ENQUIRY_LABELS, activity.toStatus)}
            </p>
          ) : null}

          {activity.message ? (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{activity.message}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
