'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Archive,
  Check,
  ExternalLink,
  EyeOff,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu';
import { confirmAction } from './confirm';
import { notifyError, notifySuccess, postJson } from './api';

export interface ListingRowActionsProps {
  id: string;
  name: string;
  slug: string;
  publicationStatus: string;
  verificationStatus: string;
  /** Called after a successful mutation; defaults to a router refresh. */
  onDone?: () => void;
}

type PublicationAction = 'publish' | 'unpublish' | 'archive' | 'restore';
type VerificationAction = 'verify' | 'reject' | 'reset';

/**
 * Row actions for one listing.
 *
 * Every action posts to the admin API and then refreshes the server-rendered
 * table — the row is never optimistically patched, so what is shown is always
 * what the database holds. A refusal (for example, publishing without an image)
 * surfaces the service's own message verbatim rather than a generic failure,
 * because that sentence tells the administrator what to fix.
 */
export function ListingRowActions({
  id,
  name,
  slug,
  publicationStatus,
  verificationStatus,
  onDone,
}: ListingRowActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const done = () => {
    if (onDone) onDone();
    else router.refresh();
  };

  async function setPublication(action: PublicationAction, successMessage: string) {
    setBusy(true);
    try {
      await postJson(`/api/admin/listings/${id}/publication`, { action });
      notifySuccess(successMessage, 'Listing updated');
      done();
    } catch (error) {
      notifyError(error, 'Change refused');
    } finally {
      setBusy(false);
    }
  }

  async function setVerification(action: VerificationAction, successMessage: string) {
    setBusy(true);
    try {
      await postJson(`/api/admin/listings/${id}/verification`, { action });
      notifySuccess(successMessage, 'Verification updated');
      done();
    } catch (error) {
      notifyError(error, 'Change refused');
    } finally {
      setBusy(false);
    }
  }

  const isArchived = publicationStatus === 'ARCHIVED';
  // Only a published listing has a public profile: an unpublished, draft or
  // archived slug is a 404 on the public site, so pointing "View on site" at
  // it would open a broken tab. Say why it is unavailable instead.
  const isPubliclyVisible = publicationStatus === 'PUBLISHED';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={busy}
          aria-label={`Actions for ${name}`}
          title="Listing actions"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Listing</DropdownMenuLabel>

        {isPubliclyVisible ? (
          <DropdownMenuItem
            onSelect={() => window.open(`/vendors/${slug}`, '_blank', 'noreferrer')}
          >
            <ExternalLink className="size-4" aria-hidden />
            View on site
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem disabled>
            <ExternalLink className="size-4" aria-hidden />
            No public page — not published
          </DropdownMenuItem>
        )}

        <DropdownMenuItem onSelect={() => router.push(`/admin/listings/${id}`)}>
          <Pencil className="size-4" aria-hidden />
          Edit listing
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {isArchived ? (
          <DropdownMenuItem
            onSelect={() => void setPublication('restore', `"${name}" restored to draft.`)}
          >
            <RotateCcw className="size-4" aria-hidden />
            Restore to draft
          </DropdownMenuItem>
        ) : (
          <>
            {publicationStatus !== 'PUBLISHED' ? (
              <DropdownMenuItem
                onSelect={() => void setPublication('publish', `"${name}" is now published.`)}
              >
                <Upload className="size-4" aria-hidden />
                Publish
              </DropdownMenuItem>
            ) : null}

            {publicationStatus === 'PUBLISHED' ? (
              <DropdownMenuItem
                onSelect={() =>
                  confirmAction({
                    title: `Unpublish "${name}"?`,
                    body: 'The listing stops appearing in search and on its public page immediately. You can publish it again at any time.',
                    confirmLabel: 'Unpublish',
                    danger: false,
                    onConfirm: () => setPublication('unpublish', `"${name}" is unpublished.`),
                  })
                }
              >
                <EyeOff className="size-4" aria-hidden />
                Unpublish
              </DropdownMenuItem>
            ) : null}

            <DropdownMenuItem
              variant="destructive"
              onSelect={() =>
                confirmAction({
                  title: `Archive "${name}"?`,
                  body: `Archiving takes "${name}" out of the directory. Customers will not find it, and it has to be restored to draft before it can be published again.`,
                  confirmLabel: 'Archive listing',
                  onConfirm: () => setPublication('archive', `"${name}" is archived.`),
                })
              }
            >
              <Archive className="size-4" aria-hidden />
              Archive
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />

        {verificationStatus !== 'VERIFIED' ? (
          <DropdownMenuItem
            onSelect={() => void setVerification('verify', `"${name}" is marked verified.`)}
          >
            <Check className="size-4" aria-hidden />
            Mark verified
          </DropdownMenuItem>
        ) : null}

        {verificationStatus !== 'REJECTED' ? (
          <DropdownMenuItem
            variant="destructive"
            onSelect={() =>
              confirmAction({
                title: `Reject verification for "${name}"?`,
                body: 'The listing is recorded as verification-rejected, which is a visible trust signal. Only do this when the submitted details could not be confirmed.',
                confirmLabel: 'Reject verification',
                onConfirm: () =>
                  setVerification('reject', `Verification for "${name}" is rejected.`),
              })
            }
          >
            <X className="size-4" aria-hidden />
            Reject verification
          </DropdownMenuItem>
        ) : null}

        {verificationStatus !== 'UNVERIFIED' ? (
          <DropdownMenuItem
            onSelect={() => void setVerification('reset', `Verification for "${name}" was reset.`)}
          >
            Reset verification
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
