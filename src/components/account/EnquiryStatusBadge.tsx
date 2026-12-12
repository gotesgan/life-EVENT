import { StatusPill } from '@/components/site/status-pill';
import type { CustomerEnquirySummary } from '@/server/dto/enquiry.dto';

/**
 * Customer-facing status pill.
 *
 * The label always comes from the DTO (`statusLabel`), which is the reviewed
 * customer wording — the internal operational vocabulary is never used here.
 * The dot means colour is not the sole carrier of meaning.
 */
export function EnquiryStatusBadge({
  status,
  label,
  size = 'sm',
}: {
  status: CustomerEnquirySummary['status'];
  label: string;
  size?: 'sm' | 'md';
}) {
  return (
    <StatusPill
      status={status}
      label={label}
      className={size === 'md' ? 'px-2.5 py-1 text-[11px]' : undefined}
    />
  );
}
