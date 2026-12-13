import Link from 'next/link';

import { Button } from '@/components/shadcn/button';
import { getOptionalUser } from '@/lib/auth/actor';
import { SignOutButton } from './sign-out-button';

/**
 * Sign-in / account affordance in the header.
 *
 * Server-rendered so the header never flashes "Sign in" at a signed-in user.
 * It reads the session, which is request data, so the caller must render it
 * inside a `<Suspense>` boundary.
 */
export async function AccountMenu() {
  const user = await getOptionalUser();

  if (!user) {
    return (
      <Button asChild size="sm" className="hidden sm:inline-flex">
        <Link href="/sign-in?next=%2Faccount">Sign in</Link>
      </Button>
    );
  }

  const firstName = user.name.trim().split(/\s+/)[0] || 'Account';

  return (
    <div className="flex items-center gap-1">
      <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
        <Link href="/account" aria-label="Your account">
          {firstName}
        </Link>
      </Button>
      <SignOutButton />
    </div>
  );
}

/** Fallback shown while the session streams in. Deliberately a real link. */
export function AccountMenuFallback() {
  return (
    <Button asChild size="sm" className="hidden sm:inline-flex">
      <Link href="/sign-in?next=%2Faccount">Sign in</Link>
    </Button>
  );
}
