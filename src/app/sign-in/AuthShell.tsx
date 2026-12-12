import type { ReactNode } from 'react';
import Link from 'next/link';

import { Skeleton } from '@/components/shadcn/skeleton';

export interface AuthShellProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
}

/**
 * The frame shared by `/sign-in` and `/sign-up`.
 *
 * Both routes are one card with the wordmark, a single `<h1>` and a form. It is
 * a Server Component so the static part of the card is in the initial HTML; only
 * the form itself (which reads `?next=` and posts to the auth handler) is a
 * Client Component.
 */
export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-16">
      <div className="border border-border bg-card p-8">
        <Link href="/" className="inline-flex items-center gap-2" aria-label="Life Events — home">
          <span className="size-2.5 bg-accent" aria-hidden />
          <span className="font-serif text-xl leading-none tracking-[-0.02em]">Life Events</span>
        </Link>

        <h1 className="mt-8 font-serif text-3xl leading-tight tracking-[-0.03em]">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>

        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

/**
 * Shown while the client form hydrates.
 *
 * `useSearchParams` always needs a `<Suspense>` boundary under Cache Components;
 * this mirrors the real form's box model so the card does not resize when the
 * form takes over.
 */
export function AuthFormSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <Skeleton className="h-16 rounded-none" />
      <Skeleton className="h-16 rounded-none" />
      <Skeleton className="h-11 rounded-none" />
    </div>
  );
}
