'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/shadcn/button';
import { Label } from '@/components/shadcn/label';
import { postJson, notifyError, notifySuccess } from './api';
import { cn } from '@/lib/utils';

export interface EnquiryAssignControlProps {
  enquiryId: string;
  /** Current enquiry-level assignee, if any. */
  currentAssigneeId: string | null;
  currentAssigneeName: string | null;
  /** Active administrators only; the service refuses anything else. */
  admins: Array<{ value: string; label: string }>;
  /** Which rows the default scope should target. */
  defaultScope?: 'lead' | 'enquiry';
  onDone?: () => void;
}

/**
 * Assignment control for the enquiry.
 *
 * `scope` is not cosmetic: `lead` assigns every provider lead in the enquiry,
 * `enquiry` assigns the shared brief itself (the enquiry-level owner shown in
 * the inbox). Both are offered because the service supports both, and leaving
 * the select empty posts `assignedAdminId: null`, which unassigns.
 */
export function EnquiryAssignControl({
  enquiryId,
  currentAssigneeId,
  currentAssigneeName,
  admins,
  defaultScope = 'enquiry',
  onDone,
}: EnquiryAssignControlProps) {
  const router = useRouter();
  const [assigneeId, setAssigneeId] = useState<string | null>(currentAssigneeId);
  const [scope, setScope] = useState<'lead' | 'enquiry'>(defaultScope);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await postJson(`/api/admin/enquiries/${enquiryId}/assign`, {
        assignedAdminId: assigneeId,
        scope,
      });
      notifySuccess(assigneeId ? 'Assignment saved.' : 'Enquiry unassigned.', 'Assignment updated');
      if (onDone) onDone();
      else router.refresh();
    } catch (error) {
      notifyError(error, 'Assignment refused');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 border border-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/*
          The fact stays a sentence — E2E asserts this exact wording — and the
          chip beside it carries the same fact non-verbally, so a queue of
          enquiries can be scanned for "Unassigned" without reading each line.
        */}
        <p className="text-xs text-muted-foreground">
          {currentAssigneeName
            ? `Currently assigned to ${currentAssigneeName}.`
            : 'Currently unassigned.'}
        </p>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] uppercase',
            currentAssigneeName
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-border bg-muted text-muted-foreground',
          )}
        >
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {currentAssigneeName ? 'Assigned' : 'Unassigned'}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="assign-to" className="text-xs font-normal text-muted-foreground">
          Assign to
        </Label>
        <select
          id="assign-to"
          value={assigneeId ?? ''}
          onChange={(event) => setAssigneeId(event.target.value || null)}
          className="h-9 w-full border border-input bg-background px-2 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <option value="">Unassigned</option>
          {admins.map((admin) => (
            <option key={admin.value} value={admin.value}>
              {admin.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">Scope</p>
        <div className="flex border border-input">
          {[
            { value: 'lead', label: 'Every provider lead' },
            { value: 'enquiry', label: 'Whole enquiry' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setScope(option.value === 'lead' ? 'lead' : 'enquiry')}
              aria-pressed={scope === option.value}
              className={cn(
                'flex-1 px-2 py-1.5 text-xs transition-colors',
                scope === option.value
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Button size="sm" disabled={busy} onClick={() => void submit()}>
          {busy ? 'Saving…' : 'Save assignment'}
        </Button>
      </div>
    </div>
  );
}
