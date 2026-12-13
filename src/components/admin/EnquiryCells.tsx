import Link from 'next/link';

import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatDateTime, formatPriceRange } from '@/lib/format';
import type { AdminEnquiryListRow } from '@/server/dto/enquiry.dto';
import { ENQUIRY_LABELS, ENQUIRY_TONES, ENQUIRY_VARIANTS, labelFor } from './status';
import { RowStack } from './AdminTable';

/**
 * Shared presentation for the enquiry screens.
 *
 * The inbox row and the detail header must never disagree about what a lead
 * status or a reference code looks like, so both render through this module.
 *
 * `contactEmailMasked`/`contactPhoneMasked` are what the list DTO publishes and
 * they are what the inbox renders — the unmasked pair is only ever available on
 * the detail page, which is the deliberate privacy boundary the service draws.
 */

/**
 * Lead status pill.
 *
 * Three channels carry the state, never colour alone (§6.5.4): the text label,
 * the leading dot, and the tone. The tone and variant come from `status.ts`, so
 * `New` is the amber call-to-attention and `Converted` the only filled green —
 * neither is the action colour, which stays on the buttons beside it.
 */
export function EnquiryStatusBadge({ status }: { status: string }) {
  return (
    <StatusBadge
      tone={ENQUIRY_TONES[status] ?? 'neutral'}
      variant={ENQUIRY_VARIANTS[status] ?? 'soft'}
      size="sm"
      dot
    >
      {labelFor(ENQUIRY_LABELS, status)}
    </StatusBadge>
  );
}

export interface EnquiryReferenceCellProps {
  row: AdminEnquiryListRow;
}

export function EnquiryReferenceCell({ row }: EnquiryReferenceCellProps) {
  return (
    <RowStack>
      <Link
        href={`/admin/enquiries/${row.id}`}
        title={`Open ${row.referenceCode}`}
        className="block max-w-[18ch] truncate font-mono text-sm font-medium underline-offset-4 hover:underline"
      >
        {row.referenceCode}
      </Link>
      {row.isPotentialDuplicate ? (
        <StatusBadge tone="warning" size="sm" dot>
          Possible duplicate
        </StatusBadge>
      ) : null}
    </RowStack>
  );
}

/**
 * Contact column. The masked email and phone are rendered exactly as the DTO
 * supplies them — this component never unmasks, because it has nothing to
 * unmask with.
 *
 * All three lines truncate with a `title`, because a long Indian name or a long
 * masked address would otherwise wrap the row to three lines and break the
 * scanability of every column beside it.
 */
export function EnquiryContactCell({ row }: EnquiryReferenceCellProps) {
  return (
    <RowStack>
      <span className="block max-w-[24ch] truncate text-sm font-medium" title={row.contactName}>
        {row.contactName}
      </span>
      <span
        className="block max-w-[24ch] truncate font-mono text-xs text-muted-foreground"
        title={row.contactEmailMasked}
      >
        {row.contactEmailMasked}
      </span>
      <span
        className="block max-w-[24ch] truncate font-mono text-xs text-muted-foreground"
        title={row.contactPhoneMasked}
      >
        {row.contactPhoneMasked}
      </span>
    </RowStack>
  );
}

export function EnquiryEventCell({ row }: EnquiryReferenceCellProps) {
  const eventDate = formatDate(row.eventDate);

  return (
    <RowStack>
      <span
        className={
          row.eventTypeName
            ? 'block max-w-[20ch] truncate text-sm'
            : 'block max-w-[20ch] truncate text-sm text-muted-foreground'
        }
        title={row.eventTypeName ?? 'No event type recorded'}
      >
        {row.eventTypeName ?? '—'}
      </span>
      <span
        className="block max-w-[20ch] truncate text-xs text-muted-foreground"
        title={eventDate ?? 'No date yet'}
      >
        {eventDate ?? 'No date yet'}
      </span>
    </RowStack>
  );
}

export function enquiryBudget(row: AdminEnquiryListRow): string {
  return (
    formatPriceRange({
      priceMin: row.budgetMin,
      priceMax: row.budgetMax,
      priceUnit: null,
    }) ?? '—'
  );
}

/** One chip per provider lead, so a multi-business enquiry is readable at a glance. */
export function EnquiryProvidersCell({ row }: EnquiryReferenceCellProps) {
  if (row.listings.length === 0) {
    return <span className="text-sm text-muted-foreground">No provider leads</span>;
  }

  return (
    <RowStack>
      {row.listings.map((lead) => (
        <div key={lead.enquiryListingId} className="flex items-center gap-1.5">
          <span
            className="block max-w-[18ch] truncate text-xs text-muted-foreground"
            title={lead.name}
          >
            {lead.name}
          </span>
          <StatusBadge
            tone={ENQUIRY_TONES[lead.status] ?? 'neutral'}
            variant={ENQUIRY_VARIANTS[lead.status] ?? 'soft'}
            size="sm"
            dot
          >
            {labelFor(ENQUIRY_LABELS, lead.status)}
          </StatusBadge>
        </div>
      ))}
    </RowStack>
  );
}

export function EnquiryAssigneeCell({ row }: EnquiryReferenceCellProps) {
  const assignee = row.assignment?.assignedAdminName ?? 'Unassigned';

  return (
    <span
      className={
        row.assignment
          ? 'block max-w-[18ch] truncate text-sm'
          : 'block max-w-[18ch] truncate text-sm text-muted-foreground'
      }
      title={assignee}
    >
      {assignee}
    </span>
  );
}

export function EnquiryCreatedCell({ row }: EnquiryReferenceCellProps) {
  const formatted = formatDateTime(row.createdAt);

  return (
    <span className="font-mono text-xs tabular-nums" title={formatted ?? undefined}>
      {formatted ?? '—'}
    </span>
  );
}
