'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { Textarea } from '@/components/shadcn/textarea';
import { vendorOnboardingSchema } from '@/lib/validation/vendor-invite';
import { VendorOnboardingImageUpload } from './VendorOnboardingImageUpload';

export interface OnboardingOption {
  value: string;
  label: string;
}

export interface VendorOnboardingFormProps {
  token: string;
  vendorTypes: readonly OnboardingOption[];
  cities: readonly OnboardingOption[];
  maxUploadBytes: number;
  defaults?: {
    businessName?: string | null;
    contactEmail?: string | null;
    vendorType?: string | null;
  };
}

interface FormValues {
  businessName: string;
  vendorType: string;
  citySlug: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  websiteUrl: string;
  description: string;
  packageName: string;
  packageDescription: string;
  packagePrice: string;
  packagePriceUnit: string;
  packageInclusions: string;
  companyWebsite: string;
}

const PRICE_UNITS = ['event', 'person', 'plate', 'hour', 'day', 'package'] as const;

function Field({
  id,
  label,
  description,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : 'flex flex-col gap-1.5'}>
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
 * The vendor's own listing form, reached from the invite link.
 *
 * One page rather than a wizard: the fields are few, and a vendor filling this in
 * on a phone is better served by seeing everything that will be asked than by
 * discovering step three after typing an address. Required fields are exactly
 * the ones the review screen needs to create a listing draft.
 */
export function VendorOnboardingForm({
  token,
  vendorTypes,
  cities,
  maxUploadBytes,
  defaults,
}: VendorOnboardingFormProps) {
  const [values, setValues] = useState<FormValues>({
    businessName: defaults?.businessName ?? '',
    vendorType: defaults?.vendorType ?? '',
    citySlug: '',
    contactName: '',
    contactPhone: '',
    contactEmail: defaults?.contactEmail ?? '',
    websiteUrl: '',
    description: '',
    packageName: '',
    packageDescription: '',
    packagePrice: '',
    packagePriceUnit: '',
    packageInclusions: '',
    companyWebsite: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageMediaIds, setImageMediaIds] = useState<string[]>([]);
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

    const payload = {
      ...values,
      token,
      websiteUrl: values.websiteUrl.trim(),
      companyWebsite: values.companyWebsite || undefined,
      packagePrice: values.packagePrice || undefined,
      packagePriceUnit: values.packagePriceUnit || undefined,
      imageMediaIds,
    };

    const parsed = vendorOnboardingSchema.safeParse(payload);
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
      response = await fetch('/api/vendor-onboarding', {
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

    setFormError(body?.error?.message ?? 'Your details were not saved. Please try again.');
  }

  if (submitted) {
    return (
      <div className="border border-emerald-200 bg-emerald-50 p-6">
        <CheckCircle2 className="size-7 text-emerald-700" aria-hidden />
        <h2 className="mt-3 font-serif text-2xl tracking-[-0.02em] text-emerald-950">
          Details received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-emerald-900">
          Thank you. The team reviews the submission and will publish your listing after checking
          the prices and photos. Reply to the email you received if anything changes.
        </p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={handleSubmit} noValidate>
      <section className="flex flex-col gap-4">
        <h3 className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
          Business details
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="onboard-name" label="Business name" error={errors.businessName}>
            <Input
              id="onboard-name"
              autoComplete="organization"
              placeholder="e.g. Gulmohar Banquets"
              value={values.businessName}
              onChange={(event) => setField('businessName', event.target.value)}
              aria-invalid={Boolean(errors.businessName)}
            />
          </Field>

          <Field id="onboard-type" label="Type of vendor" error={errors.vendorType}>
            <select
              id="onboard-type"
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

          <Field id="onboard-city" label="City" error={errors.citySlug}>
            <select
              id="onboard-city"
              value={values.citySlug}
              onChange={(event) => setField('citySlug', event.target.value)}
              className="h-10 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              <option value="">Where do you operate?</option>
              {cities.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h3 className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">Contact</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="onboard-contact-name" label="Contact person" error={errors.contactName}>
            <Input
              id="onboard-contact-name"
              autoComplete="name"
              placeholder="Who should we speak to?"
              value={values.contactName}
              onChange={(event) => setField('contactName', event.target.value)}
              aria-invalid={Boolean(errors.contactName)}
            />
          </Field>

          <Field id="onboard-phone" label="Contact number" error={errors.contactPhone}>
            <Input
              id="onboard-phone"
              type="tel"
              autoComplete="tel"
              placeholder="98765 43210"
              value={values.contactPhone}
              onChange={(event) => setField('contactPhone', event.target.value)}
              aria-invalid={Boolean(errors.contactPhone)}
            />
          </Field>

          <Field id="onboard-email" label="Email" error={errors.contactEmail}>
            <Input
              id="onboard-email"
              type="email"
              autoComplete="email"
              placeholder="you@business.com"
              value={values.contactEmail}
              onChange={(event) => setField('contactEmail', event.target.value)}
              aria-invalid={Boolean(errors.contactEmail)}
            />
          </Field>

          <Field id="onboard-website" label="Website (optional)" error={errors.websiteUrl}>
            <Input
              id="onboard-website"
              autoComplete="url"
              placeholder="https://"
              value={values.websiteUrl}
              onChange={(event) => setField('websiteUrl', event.target.value)}
              aria-invalid={Boolean(errors.websiteUrl)}
            />
          </Field>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h3 className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
          About your business
        </h3>
        <Field
          id="onboard-description"
          label="What do you offer?"
          description="Services, packages, capacity, anything a customer should know. This becomes the first draft of your listing description."
          error={errors.description}
        >
          <Textarea
            id="onboard-description"
            rows={6}
            maxLength={4000}
            placeholder="Banquet hall for 150–400 guests, in-house catering, valet parking…"
            value={values.description}
            onChange={(event) => setField('description', event.target.value)}
            aria-invalid={Boolean(errors.description)}
          />
        </Field>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-baseline gap-2">
          <h3 className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
            Packages and images
          </h3>
          <span className="font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
            Optional
          </span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Share package details and upload menu or business images. Every field here is optional and
          can be completed later.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="onboard-package-name" label="Package name" error={errors.packageName}>
            <Input
              id="onboard-package-name"
              placeholder="e.g. Wedding buffet"
              value={values.packageName}
              onChange={(event) => setField('packageName', event.target.value)}
            />
          </Field>

          <Field id="onboard-package-price" label="Starting price (₹)" error={errors.packagePrice}>
            <Input
              id="onboard-package-price"
              type="number"
              min={0}
              placeholder="e.g. 1200"
              value={values.packagePrice}
              onChange={(event) => setField('packagePrice', event.target.value)}
            />
          </Field>

          <Field id="onboard-package-unit" label="Price is per" error={errors.packagePriceUnit}>
            <select
              id="onboard-package-unit"
              value={values.packagePriceUnit}
              onChange={(event) => setField('packagePriceUnit', event.target.value)}
              className="h-10 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              <option value="">Choose a unit</option>
              {PRICE_UNITS.map((unit) => (
                <option key={unit} value={`PER_${unit.toUpperCase()}`}>
                  {unit}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="onboard-package-description"
            label="Package details"
            error={errors.packageDescription}
          >
            <Textarea
              id="onboard-package-description"
              rows={2}
              placeholder="What's included?"
              value={values.packageDescription}
              onChange={(event) => setField('packageDescription', event.target.value)}
            />
          </Field>
        </div>

        <Field
          id="onboard-package-inclusions"
          label="Package inclusions"
          description="List items separated by commas or new lines."
          error={errors.packageInclusions}
        >
          <Textarea
            id="onboard-package-inclusions"
            rows={2}
            placeholder="Venue, catering, basic decor…"
            value={values.packageInclusions}
            onChange={(event) => setField('packageInclusions', event.target.value)}
          />
        </Field>

        <VendorOnboardingImageUpload
          token={token}
          maxUploadBytes={maxUploadBytes}
          onChange={setImageMediaIds}
          onUploadingChange={setUploadingImages}
        />
      </section>

      {/* Honeypot — visually hidden, skipped by the tab order. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor="onboarding-company-website">Company website</label>
        <input
          id="onboarding-company-website"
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

      <Button type="submit" size="lg" disabled={pending || uploadingImages} className="w-full">
        <Send className="size-4" aria-hidden />
        {pending ? 'Sending…' : uploadingImages ? 'Uploading images…' : 'Send my details'}
      </Button>
    </form>
  );
}
