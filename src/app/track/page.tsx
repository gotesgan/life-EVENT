import { Suspense } from 'react';
import type { Metadata } from 'next';

import { Skeleton } from '@/components/shadcn/skeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SiteShell } from '@/components/site/site-shell';
import { TrackForm } from '@/components/site/enquiry/track-form';
import { normaliseSearchParams, type RawSearchParams } from '@/components/filters/searchParams';

export const metadata: Metadata = {
  title: 'Track an enquiry',
  description:
    'Enter the reference code from your enquiry and the email you used to see the current stage of each business you contacted.',
  robots: { index: false, follow: true },
};

function TrackSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <Skeleton className="h-64 rounded-none" />
      <Skeleton className="h-40 rounded-none" />
    </div>
  );
}

async function TrackRoute({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = normaliseSearchParams(await searchParams);

  return <TrackForm initialReference={params.reference ?? ''} initialEmail={params.email ?? ''} />;
}

export default function TrackPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="Your enquiry"
          title="Track an enquiry"
          description="Enter your reference code and the email you used. You do not need an account."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Track an enquiry' }]}
        />
        <div className="mt-8">
          <Suspense fallback={<TrackSkeleton />}>
            <TrackRoute searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </SiteShell>
  );
}
