'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDateTime, maskEmail } from '@/lib/format';
import { CUSTOMER_TONES, ROLE_TONES, USER_STATUS_LABELS, labelFor } from './status';

/**
 * The moderation row shape.
 *
 * Declared here rather than imported from the service so this module can be used
 * from a Client Component without pulling a `server-only` module into the
 * browser bundle. It mirrors the service's explicit `select` exactly.
 */
export interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
  createdAt: Date;
  _count: { enquiries: number };
}

export function CustomerStatusBadge({ status }: { status: string }) {
  return (
    <StatusBadge tone={CUSTOMER_TONES[status] ?? 'neutral'} size="sm" dot>
      {labelFor(USER_STATUS_LABELS, status)}
    </StatusBadge>
  );
}

export function CustomerRoleBadge({ role }: { role: string }) {
  return (
    <StatusBadge tone={ROLE_TONES[role] ?? 'neutral'} size="sm">
      {role === 'ADMIN' ? 'Administrator' : 'Customer'}
    </StatusBadge>
  );
}

/**
 * The account cell.
 *
 * The list masks the address — `docs/security.md` states admin list projections
 * mask by default, and this screen lists the entire customer base, so the raw
 * value is not printed. The full address is still one action away for the
 * administrator who needs to contact the account: hover shows it and the copy
 * control puts it on the clipboard.
 */
export function CustomerNameCell({ row }: { row: AdminCustomerRow }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(row.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be denied; the title attribute still exposes the
      // full address, so nothing is lost.
    }
  }

  return (
    <div className="flex flex-col gap-0.5">
      <span className="block max-w-[24ch] truncate text-sm font-medium" title={row.name}>
        {row.name}
      </span>
      <div className="flex items-center gap-1">
        <span
          className="block max-w-[24ch] truncate font-mono text-xs text-muted-foreground"
          title={row.email}
        >
          {maskEmail(row.email)}
        </span>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={`Copy the full email address for ${row.name}`}
          title={copied ? 'Copied' : 'Copy full email'}
          className="p-0.5 text-subtle transition-colors hover:text-foreground"
        >
          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
        </button>
      </div>
    </div>
  );
}

export function CustomerCreatedCell({ row }: { row: AdminCustomerRow }) {
  const formatted = formatDateTime(row.createdAt);
  return (
    <span className="font-mono text-xs tabular-nums" title={formatted ?? undefined}>
      {formatted ?? '—'}
    </span>
  );
}
