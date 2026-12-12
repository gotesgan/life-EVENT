'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/shadcn/alert-dialog';
import { Button } from '@/components/shadcn/button';
import { accountFetch, errorMessage } from './api';

/**
 * Customer-initiated cancellation, behind a confirmation dialog.
 *
 * The dialog states the consequence rather than asking "are you sure?": every
 * business on the enquiry stops being contacted, and the action cannot be undone
 * from the account. The dialog cannot be dismissed while the request is in
 * flight.
 */
export function CancelEnquiryButton({ referenceCode }: { referenceCode: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setPending(true);
    setError(null);

    try {
      await accountFetch(`/api/enquiries/${encodeURIComponent(referenceCode)}/cancel`, {
        method: 'POST',
        body: '{}',
      });
      setOpen(false);
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) setOpen(next);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          variant="outline"
          className="border-destructive/40 text-destructive hover:bg-destructive/5"
        >
          Cancel enquiry
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this enquiry?</AlertDialogTitle>
          <AlertDialogDescription>
            Every business on this enquiry stops being contacted, and any request that has not been
            answered is withdrawn. This cannot be undone from your account — you would need to send
            a new enquiry.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex items-start gap-2 border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          If a business is already in contact with you, reply to them directly instead — cancelling
          here will not close that conversation.
        </div>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep enquiry</AlertDialogCancel>
          <Button variant="destructive" onClick={cancel} disabled={pending}>
            {pending ? 'Cancelling…' : 'Cancel enquiry'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
