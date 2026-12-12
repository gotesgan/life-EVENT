'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/shadcn/button';
import { Label } from '@/components/shadcn/label';
import { Switch } from '@/components/shadcn/switch';
import { Textarea } from '@/components/shadcn/textarea';
import { postJson, notifyError, notifySuccess } from './api';
import { ALLOWED_TRANSITIONS, type EnquiryStatusValue } from '@/server/domain/enquiry-status';
import { ENQUIRY_LABELS, labelFor } from './status';

export interface EnquiryStatusControlProps {
  enquiryId: string;
  /** The provider lead this control moves. */
  enquiryListingId: string;
  currentStatus: EnquiryStatusValue;
  listingName: string;
  /** Called after a successful change; defaults to a router refresh. */
  onDone?: () => void;
}

/**
 * The per-lead status control.
 *
 * Two rules this component encodes:
 *
 * 1. **Only legal targets are offered.** The options come straight from
 *    `ALLOWED_TRANSITIONS`, so the server's state machine can never reject a
 *    move this control suggested. A closed lead (Converted, Cancelled) has an
 *    empty list and therefore no control at all, rather than a disabled select
 *    full of options that would fail.
 * 2. **Customer visibility is an explicit choice, defaulting on.** A status
 *    change normally tells the customer something happened; unticking the
 *    switch records the change internally only.
 */
export function EnquiryStatusControl({
  enquiryId,
  enquiryListingId,
  currentStatus,
  listingName,
  onDone,
}: EnquiryStatusControlProps) {
  const router = useRouter();
  const [target, setTarget] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [lostReason, setLostReason] = useState('');
  const [isCustomerVisible, setIsCustomerVisible] = useState(true);
  const [busy, setBusy] = useState(false);

  const allowed = ALLOWED_TRANSITIONS[currentStatus];

  if (allowed.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        This lead is closed — no further status changes are possible.
      </p>
    );
  }

  async function submit() {
    if (target === null) return;
    setBusy(true);
    try {
      await postJson(`/api/admin/enquiries/${enquiryId}/status`, {
        status: target,
        enquiryListingId,
        isCustomerVisible,
        ...(note.trim() ? { note: note.trim() } : {}),
        ...(target === 'LOST' && lostReason.trim() ? { lostReason: lostReason.trim() } : {}),
      });
      notifySuccess(`Lead moved to ${labelFor(ENQUIRY_LABELS, target)}.`, 'Status updated');
      setTarget(null);
      setNote('');
      setLostReason('');
      if (onDone) onDone();
      else router.refresh();
    } catch (error) {
      notifyError(error, 'Change refused');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 border border-border bg-background p-4">
      <p className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
        Move this lead
      </p>

      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor={`status-${enquiryListingId}`}
          className="text-xs font-normal text-muted-foreground"
        >
          Move {listingName} lead to
        </Label>
        <select
          id={`status-${enquiryListingId}`}
          value={target ?? ''}
          onChange={(event) => setTarget(event.target.value || null)}
          className="h-9 w-full border border-input bg-background px-2 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <option value="">Choose a status</option>
          {allowed.map((status) => (
            <option key={status} value={status}>
              {labelFor(ENQUIRY_LABELS, status)}
            </option>
          ))}
        </select>
      </div>

      {target === 'LOST' ? (
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={`lost-${enquiryListingId}`}
            className="text-xs font-normal text-muted-foreground"
          >
            Lost reason
          </Label>
          <Textarea
            id={`lost-${enquiryListingId}`}
            rows={2}
            maxLength={400}
            value={lostReason}
            onChange={(event) => setLostReason(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Why the lead did not convert. Recorded on the lead.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor={`note-${enquiryListingId}`}
          className="text-xs font-normal text-muted-foreground"
        >
          Note (optional)
        </Label>
        <Textarea
          id={`note-${enquiryListingId}`}
          rows={2}
          maxLength={1000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">Added to the lead&rsquo;s activity history.</p>
      </div>

      <div className="flex items-start gap-2">
        <Switch
          id={`visible-${enquiryListingId}`}
          checked={isCustomerVisible}
          onCheckedChange={setIsCustomerVisible}
          className="mt-0.5"
        />
        <div>
          <Label
            htmlFor={`visible-${enquiryListingId}`}
            className="cursor-pointer text-xs font-normal"
          >
            Show this update to the customer
          </Label>
          <p className="text-xs text-muted-foreground">
            Off keeps the status change internal to the back office.
          </p>
        </div>
      </div>

      {/*
        The action is the last thing in the group and stays disabled until a
        target is chosen, so the control never offers a submit that cannot
        succeed.
      */}
      <div className="flex justify-end">
        <Button size="sm" disabled={target === null || busy} onClick={() => void submit()}>
          {busy ? 'Updating…' : 'Update status'}
        </Button>
      </div>
    </div>
  );
}
