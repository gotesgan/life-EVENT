'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

import { Button } from '@/components/shadcn/button';

/**
 * Clears the Better Auth session via its handler and returns to the homepage.
 *
 * Same contract as the Mantine-era button: a plain `fetch` POST to
 * `/api/auth/sign-out`, no client auth SDK, and local pending state so a slow
 * request cannot be double-submitted.
 */
export function SignOutButton({
  redirectTo = '/',
  showLabel = false,
}: {
  redirectTo?: string;
  showLabel?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch('/api/auth/sign-out', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      });
      if (!response.ok) throw new Error(`Sign out failed: ${response.status}`);
      router.push(redirectTo);
      router.refresh();
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <Button
      variant={showLabel ? 'outline' : 'ghost'}
      size={showLabel ? 'sm' : 'icon-sm'}
      onClick={signOut}
      disabled={pending}
      aria-label={failed ? 'Sign out failed, retry' : 'Sign out'}
      title={failed ? 'Sign out failed — please try again' : 'Sign out'}
    >
      <LogOut className="size-4" />
      {showLabel ? (failed ? 'Retry sign out' : 'Sign out') : null}
    </Button>
  );
}
