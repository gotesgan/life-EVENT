'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { Textarea } from '@/components/shadcn/textarea';
import {
  createVendorApplicationSchema,
  type CreateVendorApplicationInput,
} from '@/lib/validation/vendor-application';

export interface VendorTypeOption {
  value: string;
  label: string;
}

export interface VendorApplicationFormProps {
  /** Leaf catalogue categories, as `{ value: slug, label: name }`. */
  vendorTypes: readonly VendorTypeOption[];
}

interface FormValues {
  businessName: string;
  vendorType: string;
  contactPhone: string;
  description: string;
  companyWebsite: string;
}

function Field({
  id,
  label,
  description,
  error,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The vendor registration form.
 *
 * Three fields plus a description — this is a first contact, not onboarding. The
 * vendor type is a real catalogue category, so an accepted application can be
 * turned into a listing without re-keying it.
 *
 * Nothing is stored until submit; on failure the server's field errors are mapped
 * back onto the input that caused them.
 */
export function VendorApplicationForm({ vendorTypes }: VendorApplicationFormProps) {
  const [values, setValues] = useState<FormValues>({
    businessName: '',
    vendorType: '',
    contactPhone: '',
    description: '',
    companyWebsite: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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

    const payload: CreateVendorApplicationInput = {
      businessName: values.businessName.trim(),
      vendorType: values.vendorType,
      contactPhone: values.contactPhone.trim(),
      description: values.description.trim(),
      companyWebsite: values.companyWebsite || undefined,
    };

    const parsed = createVendorApplicationSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (messages?.[0]) next[field] = messages[0];
      }
      setErrors(next);
      return;
    }

    setPending(true);

    let response: Response;
    try {
      response = await fetch('/api/vendor-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      setPending(false);
      setFormError('We could not reach the server. Check your connection and try again.');
      return;
    }

    const body = await response.json().catch(() => null);
    setPending(false);

    if (response.ok) {
      setSubmitted(true);
      return;
    }

    if (response.status === 400) {
      const fieldErrors = body?.error?.details?.fieldErrors as
        Record<string, string[] | undefined> | undefined;
      let mapped = 0;
      for (const [field, messages] of Object.entries(fieldErrors ?? {})) {
        if (!messages?.[0] || !(field in values)) continue;
        setErrors((current) => ({ ...current, [field]: messages[0] }));
        mapped += 1;
      }
      setFormError(
        mapped > 0
          ? null
          : (body?.error?.message ?? 'Some details were not accepted. Please check the form.'),
      );
      return;
    }

    setFormError(
      body?.error?.message ?? 'Something went wrong on our side. Your application was not sent.',
    );
  }

  if (submitted) {
    return (
      <div className="border border-emerald-200 bg-emerald-50 p-6">
        <CheckCircle2 className="size-7 text-emerald-700" aria-hidden />
        <h2 className="mt-3 font-serif text-2xl tracking-[-0.02em] text-emerald-950">
          Application received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-emerald-900">
          Thank you — the team reviews new businesses and will call the number you gave. Nothing
          else is needed from you right now.
        </p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <Field id="apply-name" label="Business name" error={errors.businessName}>
        <Input
          id="apply-name"
          autoComplete="organization"
          placeholder="e.g. Gulmohar Banquets"
          value={values.businessName}
          onChange={(event) => setField('businessName', event.target.value)}
          aria-invalid={Boolean(errors.businessName)}
        />
      </Field>

      <Field id="apply-type" label="Type of vendor" error={errors.vendorType}>
        <select
          id="apply-type"
          value={values.vendorType}
          onChange={(event) => setField('vendorType', event.target.value)}
          className="h-10 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <option value="">What kind of business is this?</option>
          {vendorTypes.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      <Field id="apply-phone" label="Contact number" error={errors.contactPhone}>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-subtle">
            +91
          </span>
          <Input
            id="apply-phone"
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

      <Field
        id="apply-description"
        label="Describe your business"
        description="Two or three sentences is enough. Include the services you are best known for."
        error={errors.description}
      >
        <Textarea
          id="apply-description"
          rows={4}
          maxLength={2000}
          placeholder="What you offer, where you work, and the price band your customers usually book in."
          value={values.description}
          onChange={(event) => setField('description', event.target.value)}
          aria-invalid={Boolean(errors.description)}
        />
      </Field>

      {/* Honeypot: off-screen, unlabelled, out of the tab order. */}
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

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        data-tour="vendor-form-submit"
        className="w-full"
      >
        <Send className="size-4" aria-hidden />
        {pending ? 'Sending…' : 'Send application'}
      </Button>

      <p className="text-center text-xs text-subtle">
        No fee to apply. Listing is free while the marketplace is in its launch catalogue.
      </p>
    </form>
  );
}
