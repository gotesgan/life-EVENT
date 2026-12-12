'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Send } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Checkbox } from '@/components/shadcn/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/shadcn/dialog';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { Textarea } from '@/components/shadcn/textarea';
import { trackMetaEvent } from '@/lib/analytics/meta-pixel';
import { deriveIdempotencyKey } from '@/lib/enquiry-idempotency';
import { PRIVACY_POLICY_VERSION, createEnquirySchema } from '@/lib/validation/enquiry';
import { cn } from '@/lib/utils';

export interface EnquiryDialogProps {
  /** Opaque `ul_<id>` reference — never the slug, which would spell the name out. */
  listingRef: string;
  /** True while the trading name is withheld; the copy explains the unlock. */
  hidden: boolean;
  eventTypeOptions?: readonly { value: string; label: string }[];
  title?: string;
  triggerLabel?: string;
  triggerVariant?: 'default' | 'accent' | 'outline' | 'ghost';
  triggerSize?: 'sm' | 'default' | 'lg';
  triggerFullWidth?: boolean;
}

interface FormValues {
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  eventDate: string;
  guestCount: string;
  eventTypeSlug: string;
  requirements: string;
  consentPrivacy: boolean;
  companyWebsite: string;
}

interface SubmissionResult {
  referenceCode: string;
  listingName: string | null;
  duplicate: boolean;
}

const INITIAL: FormValues = {
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  eventDate: '',
  guestCount: '',
  eventTypeSlug: '',
  requirements: '',
  consentPrivacy: false,
  companyWebsite: '',
};

function Field({
  id,
  label,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The enquiry form in a dialog.
 *
 * One listing per form by design: the product asks visitors to enquire about the
 * venue they are actually looking at, so every enquiry carries a single business
 * and can be triaged, assigned and answered on its own.
 *
 * Submitting unlocks the identity. The server sets a signed reveal cookie in the
 * same response, and `router.refresh()` re-renders the profile so the real name
 * and contact channels appear in place.
 */
export function EnquiryDialog({
  listingRef,
  hidden,
  eventTypeOptions = [],
  title = 'Send an enquiry',
  triggerLabel = 'Send an enquiry',
  triggerVariant = 'default',
  triggerSize = 'default',
  triggerFullWidth = false,
}: EnquiryDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState<SubmissionResult | null>(null);

  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Record<string, string> = {};
    if (!values.consentPrivacy) {
      nextErrors.consentPrivacy = 'Please accept the privacy terms before sending your enquiry';
    }

    const body = {
      listings: [listingRef],
      contactName: values.contactName.trim(),
      contactEmail: values.contactEmail.trim(),
      contactPhone: values.contactPhone.trim(),
      contactMethod: 'EMAIL' as const,
      eventDateFlexible: true,
      consentPrivacy: true as const,
      consentPolicyVersion: PRIVACY_POLICY_VERSION,
      ...(values.eventTypeSlug ? { eventTypeSlug: values.eventTypeSlug } : {}),
      ...(values.eventDate ? { eventDate: values.eventDate } : {}),
      ...(values.guestCount ? { guestCount: Number(values.guestCount) } : {}),
      ...(values.requirements.trim() ? { requirements: values.requirements.trim() } : {}),
      ...(values.companyWebsite ? { companyWebsite: values.companyWebsite } : {}),
    };

    const parsed = createEnquirySchema.safeParse(body);
    if (!parsed.success) {
      for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (messages?.[0]) nextErrors[field] = messages[0];
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setPending(true);

    let response: Response;
    try {
      response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': deriveIdempotencyKey(body),
        },
        body: JSON.stringify(body),
      });
    } catch {
      setPending(false);
      setFormError('We could not reach the server. Check your connection and try again.');
      return;
    }

    const result = await response.json().catch(() => null);
    setPending(false);

    if (response.ok && result?.data?.referenceCode) {
      setSubmitted({
        referenceCode: result.data.referenceCode as string,
        listingName:
          Array.isArray(result.data.listings) && typeof result.data.listings[0] === 'string'
            ? (result.data.listings[0] as string)
            : null,
        duplicate: result.data.duplicate === true,
      });
      trackMetaEvent('Lead', {
        eventId: result.data.referenceCode as string,
        params: {
          content_type: 'product',
          content_name: Array.isArray(result.data.listings)
            ? (result.data.listings as string[]).join(', ')
            : undefined,
        },
      });
      router.refresh();
      return;
    }

    if (response.status === 400) {
      const fieldErrors = result?.error?.details?.fieldErrors as
        Record<string, string[] | undefined> | undefined;
      let mapped = 0;
      if (fieldErrors) {
        for (const [field, messages] of Object.entries(fieldErrors)) {
          if (!messages?.[0] || !(field in values)) continue;
          nextErrors[field] = messages[0];
          mapped += 1;
        }
      }
      if (mapped > 0) setErrors(nextErrors);
      else
        setFormError(
          result?.error?.message ?? 'Some details were not accepted. Please check the form.',
        );
      return;
    }

    setFormError(
      result?.error?.message ??
        'Something went wrong on our side. Your enquiry was not sent. Try again.',
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSubmitted(null);
          setFormError(null);
          setErrors({});
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant={triggerVariant}
          size={triggerSize}
          className={triggerFullWidth ? 'w-full' : undefined}
        >
          {triggerLabel}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        {submitted ? (
          <div className="flex flex-col items-start gap-3">
            <CheckCircle2 className="size-8 text-emerald-700" aria-hidden />
            <DialogTitle className="font-serif text-2xl">
              {submitted.duplicate ? 'Already received' : 'Enquiry sent'}
            </DialogTitle>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {submitted.listingName ? (
                <>
                  This business is{' '}
                  <strong className="text-foreground">{submitted.listingName}</strong>. Its contact
                  details are in the panel beside this form, and it replies to you directly using
                  the details you gave.
                </>
              ) : (
                <>The business replies to you directly using the details you gave.</>
              )}
            </p>
            <p className="text-sm text-muted-foreground">
              Reference{' '}
              <strong className="font-mono text-foreground">{submitted.referenceCode}</strong> —
              keep it to check progress.
            </p>
            <div className="mt-2 flex w-full flex-col gap-2 sm:flex-row">
              <Button asChild variant="outline" className="sm:flex-1">
                <Link href="/track">Track this enquiry</Link>
              </Button>
              <Button variant="ghost" onClick={() => setOpen(false)} className="sm:flex-1">
                Done
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">{title}</DialogTitle>
              <DialogDescription>
                {hidden
                  ? 'One short form — no account needed. Sending it reveals the business name and contact details.'
                  : 'Your details go to this business only. One enquiry, one reply, no phone-number chasing.'}
              </DialogDescription>
            </DialogHeader>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="enquiry-name" label="Full name" error={errors.contactName}>
                  <Input
                    id="enquiry-name"
                    autoComplete="name"
                    placeholder="Your name"
                    value={values.contactName}
                    onChange={(event) => setField('contactName', event.target.value)}
                    aria-invalid={Boolean(errors.contactName)}
                  />
                </Field>

                <Field id="enquiry-phone" label="Contact number" error={errors.contactPhone}>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-subtle">
                      +91
                    </span>
                    <Input
                      id="enquiry-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="98765 43210"
                      className="pl-12"
                      value={values.contactPhone}
                      onChange={(event) => setField('contactPhone', event.target.value)}
                      aria-invalid={Boolean(errors.contactPhone)}
                    />
                  </div>
                </Field>

                <Field id="enquiry-email" label="Email address" error={errors.contactEmail}>
                  <Input
                    id="enquiry-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={values.contactEmail}
                    onChange={(event) => setField('contactEmail', event.target.value)}
                    aria-invalid={Boolean(errors.contactEmail)}
                  />
                </Field>

                <Field id="enquiry-date" label="Event date" error={errors.eventDate}>
                  <Input
                    id="enquiry-date"
                    type="date"
                    value={values.eventDate}
                    onChange={(event) => setField('eventDate', event.target.value)}
                    aria-invalid={Boolean(errors.eventDate)}
                  />
                </Field>

                <Field id="enquiry-guests" label="Guests" error={errors.guestCount}>
                  <Input
                    id="enquiry-guests"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={200000}
                    placeholder="e.g. 250"
                    value={values.guestCount}
                    onChange={(event) => setField('guestCount', event.target.value)}
                    aria-invalid={Boolean(errors.guestCount)}
                  />
                </Field>

                <Field id="enquiry-type" label="Function type" error={errors.eventTypeSlug}>
                  <select
                    id="enquiry-type"
                    value={values.eventTypeSlug}
                    onChange={(event) => setField('eventTypeSlug', event.target.value)}
                    className="h-10 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
                  >
                    <option value="">Choose if you know it</option>
                    {eventTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field
                id="enquiry-requirements"
                label="Anything the business should know"
                error={errors.requirements}
              >
                <Textarea
                  id="enquiry-requirements"
                  rows={3}
                  maxLength={4000}
                  placeholder="Timings, budget band, specific requirements…"
                  value={values.requirements}
                  onChange={(event) => setField('requirements', event.target.value)}
                  aria-invalid={Boolean(errors.requirements)}
                />
              </Field>

              <div className="flex flex-col gap-1">
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="enquiry-consent"
                    checked={values.consentPrivacy}
                    onCheckedChange={(checked) => setField('consentPrivacy', checked === true)}
                    aria-invalid={Boolean(errors.consentPrivacy)}
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="enquiry-consent"
                    className="cursor-pointer text-xs leading-relaxed font-normal text-muted-foreground"
                  >
                    I agree to the{' '}
                    <Link href="/privacy" className="text-foreground underline underline-offset-4">
                      privacy terms
                    </Link>{' '}
                    and to this business contacting me about my event.
                  </Label>
                </div>
                {errors.consentPrivacy ? (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.consentPrivacy}
                  </p>
                ) : null}
              </div>

              {/* Honeypot: off-screen, unlabelled, not in the tab order. */}
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.companyWebsite}
                  onChange={(event) => setField('companyWebsite', event.target.value)}
                />
              </div>

              {formError ? (
                <p
                  className="border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                  role="alert"
                >
                  {formError}
                </p>
              ) : null}

              <Button type="submit" size="lg" disabled={pending} className="w-full">
                <Send className="size-4" aria-hidden />
                {pending ? 'Sending…' : 'Send enquiry'}
              </Button>

              <p className="text-center text-xs text-subtle">
                No account needed. One enquiry per business, so replies and prices stay clear.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
