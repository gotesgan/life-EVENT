'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Label } from '@/components/shadcn/label';
import { Switch } from '@/components/shadcn/switch';
import { Textarea } from '@/components/shadcn/textarea';
import { postJson, notifyError, notifySuccess } from './api';
import type { AdminEnquiryDetail } from '@/server/dto/enquiry.dto';
import { formatDateTime } from '@/lib/format';

export interface EnquiryNotesPanelProps {
  enquiryId: string;
  notes: AdminEnquiryDetail['notes'];
  /** Provider leads a note can be attached to. */
  leads: Array<{ value: string; label: string }>;
  onDone?: () => void;
}

/**
 * Private follow-up notes.
 *
 * Notes are internal by default and the UI says so twice: a labelled banner at
 * the top of the panel and a "share with customer" switch that starts off.
 * Sharing is the deliberate exception, because a note is where an administrator
 * writes something the customer must not read.
 */
export function EnquiryNotesPanel({ enquiryId, notes, leads, onDone }: EnquiryNotesPanelProps) {
  const router = useRouter();
  const [body, setBody] = useState('');
  const [enquiryListingId, setEnquiryListingId] = useState<string | null>(null);
  const [shareWithCustomer, setShareWithCustomer] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const trimmed = body.trim();
    if (trimmed.length < 2) return;

    setBusy(true);
    try {
      await postJson(`/api/admin/enquiries/${enquiryId}/notes`, {
        body: trimmed,
        shareWithCustomer,
        ...(enquiryListingId ? { enquiryListingId } : {}),
      });
      notifySuccess(
        shareWithCustomer ? 'Note added and shared with the customer.' : 'Private note added.',
        'Note saved',
      );
      setBody('');
      setEnquiryListingId(null);
      setShareWithCustomer(false);
      if (onDone) onDone();
      else router.refresh();
    } catch (error) {
      notifyError(error, 'Note not saved');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/*
        The private-data notice. The lock glyph is the non-colour channel: this
        panel is the one place in the enquiry screen that holds something the
        customer must never see.
      */}
      <div className="flex items-start gap-2 border border-amber-200 bg-amber-50 p-3 text-amber-900">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
        <div>
          <p className="text-xs font-medium">Internal notes</p>
          <p className="mt-0.5 text-xs leading-relaxed">
            Notes are visible to administrators only. They never appear on the customer&apos;s
            timeline unless you explicitly share one.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="note-body" className="text-xs font-normal text-muted-foreground">
          Add a note
        </Label>
        <Textarea
          id="note-body"
          rows={3}
          maxLength={4000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          What happened, what was agreed, what to do next.
        </p>
      </div>

      {leads.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="note-lead" className="text-xs font-normal text-muted-foreground">
            Attach to
          </Label>
          <select
            id="note-lead"
            value={enquiryListingId ?? ''}
            onChange={(event) => setEnquiryListingId(event.target.value || null)}
            className="h-9 w-full border border-input bg-background px-2 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <option value="">Whole enquiry</option>
            {leads.map((lead) => (
              <option key={lead.value} value={lead.value}>
                {lead.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Optional. Attaching keeps the note next to the provider lead it concerns.
          </p>
        </div>
      ) : null}

      <div className="flex items-start gap-2">
        <Switch
          id="note-share"
          checked={shareWithCustomer}
          onCheckedChange={setShareWithCustomer}
          className="mt-0.5"
        />
        <div>
          <Label htmlFor="note-share" className="cursor-pointer text-xs font-normal">
            Share this note with the customer
          </Label>
          <p className="text-xs text-muted-foreground">
            On promotes the note into the customer-visible timeline.
          </p>
        </div>
      </div>

      <div>
        <Button size="sm" disabled={busy || body.trim().length < 2} onClick={() => void submit()}>
          {busy ? 'Saving…' : 'Add note'}
        </Button>
      </div>

      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notes yet.</p>
      ) : (
        <ul className="divide-y divide-border border-t border-border">
          {notes.map((note) => (
            <li key={note.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Lock
                  className="size-3 text-subtle"
                  aria-label="Private note, visible to administrators only"
                />
                <span className="text-xs font-medium">{note.authorName ?? 'Unknown author'}</span>
                <span className="font-mono text-[10px] text-subtle">
                  {formatDateTime(note.createdAt) ?? '—'}
                </span>
                {note.listingName ? (
                  <span className="font-mono text-[10px] text-subtle">· {note.listingName}</span>
                ) : null}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{note.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
