import { Skeleton } from '@/components/shadcn/skeleton';

/**
 * Root loading state.
 *
 * Keep this fallback independent of the site shell: Next can render it while
 * the global error boundary replaces the root layout, outside app providers.
 */
export default function Loading() {
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
      <div aria-hidden className="flex flex-col gap-3">
        <Skeleton className="h-10 w-[44%] rounded-none" />
        <Skeleton className="h-4 w-[64%] rounded-none" />
      </div>

      <p role="status" className="sr-only">
        Loading…
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="aspect-[4/3] rounded-none" />
        ))}
      </div>
    </main>
  );
}
