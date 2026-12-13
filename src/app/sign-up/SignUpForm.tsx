'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Field, PasswordField } from '@/app/sign-in/auth-field';
import { safeNext, withNext } from '@/app/sign-in/next-param';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/**
 * Account creation.
 *
 * Posts `{ email, password, name }` to the documented Better Auth handler
 * (`POST /api/auth/sign-up/email`). `role` and `status` are declared
 * `input: false` on the server, so this form cannot ask for them even if it
 * tried — they are created with their server-owned defaults.
 *
 * There is no social sign-up and no "forgot password": neither exists on the
 * server, so neither appears here.
 */
export function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get('next'));

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function signUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = 'Enter the name the businesses should use';
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address';
    if (password.length < 8) nextErrors.password = 'Use at least 8 characters for your password';
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Both passwords must match';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setPending(true);

    let response: Response;
    try {
      response = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, name: name.trim() }),
      });
    } catch {
      setFormError('We could not reach the server. Check your connection and try again.');
      setPending(false);
      return;
    }

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      setFormError(
        body?.message ?? 'We could not create that account. Check the details above and try again.',
      );
      setPending(false);
      return;
    }

    // `autoSignIn` is enabled on the server, so the session cookie is already
    // set and the account pages will resolve immediately.
    router.push(next);
    router.refresh();
  }

  return (
    <>
      <form className="flex flex-col gap-4" onSubmit={signUp} noValidate>
        {formError ? (
          <p
            className="flex items-start gap-2 border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {formError}
          </p>
        ) : null}

        <Field
          id="signup-name"
          label="Your name"
          description="Businesses see this name on the enquiries you send"
          error={errors.name}
        >
          <Input
            id="signup-name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
        </Field>

        <Field id="signup-email" label="Email" error={errors.email}>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>

        <PasswordField
          id="signup-password"
          label="Password"
          description="At least 8 characters"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={errors.password}
        />

        <PasswordField
          id="signup-confirm"
          label="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={errors.confirmPassword}
        />

        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href={withNext('/sign-in', next)}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>

      <p className="mt-4 text-center text-xs leading-relaxed text-subtle">
        We store your name, email and password, plus any profile details you add later. Read the{' '}
        <Link href="/privacy" className="text-foreground underline underline-offset-4">
          privacy notice
        </Link>{' '}
        and the{' '}
        <Link href="/terms" className="text-foreground underline underline-offset-4">
          terms
        </Link>
        .
      </p>
    </>
  );
}
