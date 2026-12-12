import { Skeleton } from '@/components/shadcn/skeleton';
import { SiteShell } from '@/components/site/site-shell';

/**
 * Root page-level loading state.
 *
 * It renders the same shell and the same card grid the real pages use, so the
 * fallback tracks the real layout. The title block is `aria-hidden` and the grid
 * carries the single `role="status"` announcement, so a screen reader hears one
 * "loading", not a dozen empty boxes.
 */
export default function Loading() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-6">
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
      </div>
    </SiteShell>
  );
}
