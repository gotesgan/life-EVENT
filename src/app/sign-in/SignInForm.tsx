'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Field, PasswordField } from './auth-field';
import { safeNext, withNext } from './next-param';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/**
 * Sign-in form.
 *
 * Posts the documented Better Auth contract (`POST /api/auth/sign-in/email`,
 * `{ email, password }`) and navigates with `router.push(next)` on success.
 * There is deliberately no social login and no password-reset link: neither is
 * implemented, and a control that cannot work is worse than no control.
 *
 * A failed sign-in never says whether the address exists — every credential
 * failure produces the same sentence. The only server message surfaced verbatim
 * is a rate-limit notice, which is about the request, not the account.
 */
export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get('next'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Record<string, string> = {};
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address';
    if (password.length < 8) nextErrors.password = 'Your password is at least 8 characters';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setPending(true);

    let response: Response;
    try {
      response = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
    } catch {
      setFormError('We could not reach the server. Check your connection and try again.');
      setPending(false);
      return;
    }

    if (!response.ok) {
      // 429 is about the request rate, so its message is safe to show. Anything
      // else could disclose whether the address has an account.
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      setFormError(
        response.status === 429
          ? (body?.message ?? 'Too many attempts. Wait a minute and try again.')
          : 'Email or password is incorrect. Check both and try again.',
      );
      setPending(false);
      return;
    }

    /*
     * The admin shell is a blocking, authorized segment: it was fetched while the
     * visitor was anonymous, and its redirect payload can be reused by the client
     * router right after sign-in. A full navigation guarantees the next request is
     * server-rendered with the new cookie; ordinary destinations keep the SPA
     * transition.
     */
    if (next.startsWith('/admin')) {
      window.location.assign(next);
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <>
      <form className="flex flex-col gap-4" onSubmit={signIn} noValidate>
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
          id="signin-email"
          label="Email"
          description="The address you used when you sent an enquiry"
          error={errors.email}
        >
          <Input
            id="signin-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>

        <PasswordField
          id="signin-password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={errors.password}
        />

        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{' '}
        <Link
          href={withNext('/sign-up', next)}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>

      <p className="mt-4 text-center text-xs leading-relaxed text-subtle">
        Password reset is not available yet. If you lose your password, contact us and we will help
        you regain access.
      </p>
    </>
  );
}
