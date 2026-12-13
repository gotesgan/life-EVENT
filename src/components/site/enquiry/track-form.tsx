'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Search, SearchX } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { StatusPill } from '@/components/site/status-pill';
import { formatDate } from '@/lib/format';
import { trackEnquirySchema } from '@/lib/validation/enquiry';

interface TrackedEnquiry {
  referenceCode: string;
  status: string;
  statusLabel: string;
  statusDescription: string;
  createdAt: string;
  eventDate: string | null;
  listings: Array<{ name: string; slug: string; statusLabel: string }>;
}

function isTrackedEnquiry(value: unknown): value is TrackedEnquiry {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Partial<TrackedEnquiry>;
  return (
    typeof data.referenceCode === 'string' &&
    typeof data.statusLabel === 'string' &&
    typeof data.statusDescription === 'string' &&
    Array.isArray(data.listings)
  );
}

function readData(value: unknown): TrackedEnquiry | null {
  if (typeof value !== 'object' || value === null || !('data' in value)) return null;
  const data = (value as { data: unknown }).data;
  return isTrackedEnquiry(data) ? data : null;
}

function readErrorMessage(value: unknown): string | null {
  if (typeof value !== 'object' || value === null || !('error' in value)) return null;
  const error = (value as { error: unknown }).error;
  if (typeof error !== 'object' || error === null) return null;
  const message = (error as { message?: unknown }).message;
  return typeof message === 'string' ? message : null;
}

function readJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function retryGuidance(seconds: number | null): string {
  if (seconds === null || seconds <= 0) return '';
  if (seconds < 60) return ` Please try again in ${seconds} second${seconds === 1 ? '' : 's'}.`;
  const minutes = Math.round(seconds / 60);
  return ` Please try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`;
}

/**
 * Guest progress lookup.
 *
 * Deliberately asks for the reference **and** the email, because the endpoint
 * requires both: knowing one reveals nothing about the other. On a mismatch the
 * screen shows one message that never hints which half was right — the same
 * posture the API takes with its 404.
 */
export function TrackForm({
  initialReference = '',
  initialEmail = '',
}: {
  initialReference?: string;
  initialEmail?: string;
}) {
  const [reference, setReference] = useState(initialReference);
  const [email, setEmail] = useState(initialEmail);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TrackedEnquiry | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const reset = () => {
    setResult(null);
    setNotFound(false);
    setFormError(null);
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    reset();

    const parsed = trackEnquirySchema.safeParse({ referenceCode: reference, email });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (messages?.[0]) next[field] = messages[0];
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setPending(true);

    let response: Response;
    try {
      response = await fetch('/api/enquiries/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
    } catch {
      setPending(false);
      setFormError('We could not reach the server. Check your connection and try again.');
      return;
    }

    const body = await readJson(response);
    setPending(false);

    if (response.ok) {
      const data = readData(body);
      if (data) {
        setResult(data);
        return;
      }
      setFormError('Something went wrong on our side. Try again in a moment.');
      return;
    }

    if (response.status === 404) {
      setNotFound(true);
      return;
    }

    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('Retry-After'));
      setFormError(
        `${readErrorMessage(body) ?? 'Too many tracking attempts.'}${retryGuidance(
          Number.isFinite(retryAfter) ? retryAfter : null,
        )}`,
      );
      return;
    }

    setFormError(
      readErrorMessage(body) ?? 'Something went wrong on our side. Your enquiry is not affected.',
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="border border-border bg-card p-6">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="track-reference">Reference code</Label>
            <Input
              id="track-reference"
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="LE-7K3M9QP2"
              value={reference}
              onChange={(event) => {
                setReference(event.target.value);
                reset();
              }}
              aria-invalid={Boolean(errors.referenceCode)}
              aria-describedby="track-reference-help"
            />
            <p id="track-reference-help" className="text-xs text-muted-foreground">
              It looks like LE-7K3M9QP2 and is in the first email we sent you.
            </p>
            {errors.referenceCode ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.referenceCode}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="track-email">Email you used</Label>
            <Input
              id="track-email"
              type="email"
              autoComplete="email"
              placeholder="priya@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                reset();
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby="track-email-help"
            />
            <p id="track-email-help" className="text-xs text-muted-foreground">
              The address you entered on the enquiry form.
            </p>
            {errors.email ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.email}
              </p>
            ) : null}
          </div>

          {formError ? (
            <p
              className="flex items-start gap-2 border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {formError}
            </p>
          ) : null}

          <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
            <Search className="size-4" aria-hidden />
            {pending ? 'Looking…' : 'Find my enquiry'}
          </Button>
        </form>
      </div>

      {notFound ? (
        <div className="border border-border bg-muted/40 p-6">
          <SearchX className="size-5 text-subtle" aria-hidden />
          <p className="mt-3 text-sm leading-relaxed" role="status">
            We could not find an enquiry with that reference and email. Check both and try again —
            the reference is in the first email we sent you.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Sent your enquiry from a different address? Try that one. Still stuck?{' '}
            <Link href="/vendors" className="text-foreground underline underline-offset-4">
              Start a new enquiry
            </Link>
            .
          </p>
        </div>
      ) : null}

      {result ? (
        <div className="border border-border bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
                Reference
              </p>
              <p className="mt-1 font-mono text-xl font-medium tracking-[-0.02em]">
                {result.referenceCode}
              </p>
            </div>
            <StatusPill status={result.status} label={result.statusLabel} />
          </div>

          <p className="mt-4 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
            {result.statusDescription}
          </p>

          {result.eventDate ? (
            <p className="mt-2 font-mono text-[10px] tracking-[0.1em] text-subtle uppercase">
              Event date: {formatDate(result.eventDate)}
            </p>
          ) : null}

          <div className="mt-6 border-t border-border pt-4">
            <h2 className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
              Businesses in this enquiry
            </h2>
            <ul className="mt-2 divide-y divide-border">
              {result.listings.map((listing) => (
                <li
                  key={listing.slug}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                >
                  <Link
                    href={`/vendors/${listing.slug}`}
                    className="text-sm font-medium underline-offset-4 hover:underline"
                  >
                    {listing.name}
                  </Link>
                  <StatusPill status="CONTACTED" label={listing.statusLabel} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
