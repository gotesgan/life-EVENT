'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';

import { Button } from '@/components/shadcn/button';
import { Checkbox } from '@/components/shadcn/checkbox';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { customerProfileUpdateSchema } from '@/lib/validation/account';
import { accountFetch, errorMessage, fieldErrorsFrom } from './api';
import { CONTACT_METHOD_OPTIONS, type ContactMethodValue } from './contact-method';

interface ProfileValues {
  name: string;
  phone: string;
  citySlug: string | null;
  preferredContactMethod: ContactMethodValue;
  marketingConsent: boolean;
}

/**
 * The form schema is the API contract, with one presentation-side adjustment:
 * an empty phone input means "leave the number unchanged" (the contract uses
 * `undefined` for that), and `phoneSchema` correctly rejects `''`. Wrapping the
 * canonical schema keeps a single source of truth for every other rule.
 */
const profileFormSchema = z.preprocess((values) => {
  if (typeof values !== 'object' || values === null) return values;
  const phone = (values as { phone?: unknown }).phone;
  if (typeof phone === 'string' && phone.trim() === '') {
    return { ...(values as Record<string, unknown>), phone: undefined };
  }
  return values;
}, customerProfileUpdateSchema);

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
 * Editable profile fields.
 *
 * Name, phone, city, preferred contact method and marketing consent are exactly
 * the fields `PATCH /api/account` accepts. Email, role and status are shown
 * read-only by the page — they are not rendered here at all.
 */
export function ProfileForm({
  defaultValues,
  cities,
}: {
  defaultValues: ProfileValues;
  cities: ReadonlyArray<{ value: string; label: string }>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProfileValues>(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  const dirty = JSON.stringify(values) !== JSON.stringify(defaultValues);

  const setField = <K extends keyof ProfileValues>(key: K, value: ProfileValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaved(false);

    const trimmedPhone = values.phone.trim();
    const payload = {
      name: values.name.trim(),
      // Empty means "keep the number on file": the contract accepts `undefined`,
      // not an empty string.
      phone: trimmedPhone === '' ? undefined : trimmedPhone,
      citySlug: values.citySlug,
      preferredContactMethod: values.preferredContactMethod,
      marketingConsent: values.marketingConsent,
    };

    const parsed = profileFormSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (messages?.[0]) next[field] = messages[0];
      }
      setErrors(next);
      return;
    }

    setPending(true);
    try {
      await accountFetch('/api/account', { method: 'PATCH', body: JSON.stringify(payload) });
      setSaved(true);
      router.refresh();
    } catch (error) {
      const fieldErrors = fieldErrorsFrom(error);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setFormError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="flex flex-col gap-8" onSubmit={save} noValidate>
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
          Your details
        </legend>

        <Field
          id="profile-name"
          label="Your name"
          description="The name businesses see on the enquiries you send"
          error={errors.name}
        >
          <Input
            id="profile-name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => setField('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
        </Field>

        <Field
          id="profile-phone"
          label="Phone"
          description="Used only for the enquiries you send. Include the country code. Leave blank to keep the number already on file."
          error={errors.phone}
        >
          <Input
            id="profile-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => setField('phone', event.target.value)}
            aria-invalid={Boolean(errors.phone)}
          />
        </Field>

        <Field
          id="profile-city"
          label="City"
          description="Where you are usually based. It helps us show relevant businesses."
          error={errors.citySlug}
        >
          <select
            id="profile-city"
            value={values.citySlug ?? ''}
            onChange={(event) => setField('citySlug', event.target.value || null)}
            className="h-10 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <option value="">Choose a city</option>
            {cities.map((city) => (
              <option key={city.value} value={city.value}>
                {city.label}
              </option>
            ))}
          </select>
        </Field>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
          Contact preferences
        </legend>

        <Field
          id="profile-contact-method"
          label="Preferred contact method"
          description="How businesses on your enquiries should reach you first."
          error={errors.preferredContactMethod}
        >
          <select
            id="profile-contact-method"
            value={values.preferredContactMethod}
            onChange={(event) =>
              setField('preferredContactMethod', event.target.value as ContactMethodValue)
            }
            className="h-10 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            {CONTACT_METHOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex items-start gap-2">
          <Checkbox
            id="profile-marketing"
            checked={values.marketingConsent}
            onCheckedChange={(checked) => setField('marketingConsent', checked === true)}
            className="mt-0.5"
          />
          <div>
            <Label htmlFor="profile-marketing" className="cursor-pointer font-normal">
              Email me occasional updates
            </Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Product news and vendor suggestions. Every email has an unsubscribe link, and this
              choice is stored with your profile.
            </p>
          </div>
        </div>
      </fieldset>

      {formError ? (
        <p
          className="border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
        <Button type="submit" disabled={pending || !dirty}>
          {pending ? 'Saving…' : 'Save changes'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setValues(defaultValues);
            setErrors({});
            setSaved(false);
          }}
          disabled={pending || !dirty}
        >
          Undo changes
        </Button>
        <p className="text-xs text-muted-foreground" role="status">
          {saved ? 'Saved' : dirty ? 'Unsaved changes' : ''}
        </p>
      </div>
    </form>
  );
}
