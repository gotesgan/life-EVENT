import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';

import { Button } from '@/components/ui';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/shadcn/skeleton';
import { prisma } from '@/lib/db';

export const metadata = { title: 'Reports' };

const ENQUIRY_STATUSES = [
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'SHARED_WITH_PROVIDER',
  'CONVERTED',
  'LOST',
  'CANCELLED',
  'DUPLICATE',
  'SPAM',
] as const;

/** Module scope keeps `Date.now()` out of the component's render path. */
function thirtyDaysAgo(): Date {
  return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-border bg-card p-5">
      <p className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">{label}</p>
      <p className="mt-2 font-mono text-3xl leading-none font-medium tracking-[-0.03em]">{value}</p>
    </div>
  );
}

function StatusList({ rows }: { rows: ReadonlyArray<{ label: string; count: number }> }) {
  return (
    <ul className="mt-4 divide-y divide-border border-t border-border">
      {rows.map((row) => (
        <li key={row.label} className="flex items-center justify-between gap-3 py-2">
          <span className="truncate text-sm capitalize">{row.label}</span>
          <span className="font-mono text-sm tabular-nums">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}

async function ReportsContent() {
  await connection();

  const since = thirtyDaysAgo();

  const [
    enquiryByStatus,
    applicationByStatus,
    enquiriesLast30,
    emailFailures,
    metaFailures,
    topListings,
    recentApplications,
  ] = await Promise.all([
    prisma.enquiry.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.vendorApplication.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.enquiry.count({ where: { createdAt: { gte: since } } }),
    prisma.emailLog.count({ where: { status: 'FAILED' } }),
    prisma.metaEventLog.count({ where: { status: 'FAILED' } }),
    prisma.enquiryListing.groupBy({
      by: ['listingId'],
      _count: { _all: true },
      orderBy: { _count: { listingId: 'desc' } },
      take: 8,
    }),
    prisma.vendorApplication.count({ where: { createdAt: { gte: since } } }),
  ]);

  const listingRows = topListings.length
    ? await prisma.businessListing.findMany({
        where: { id: { in: topListings.map((row) => row.listingId) } },
        select: {
          id: true,
          name: true,
          primaryCategory: { select: { name: true } },
          primaryLocation: { select: { name: true } },
        },
      })
    : [];
  const listingById = new Map(listingRows.map((row) => [row.id, row]));

  const statusCounts = new Map(enquiryByStatus.map((row) => [row.status, row._count._all]));
  const applicationCounts = new Map(
    applicationByStatus.map((row) => [row.status, row._count._all]),
  );

  return (
    <div className="mt-8 flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="default" size="sm">
          <Link href="/api/admin/reports/export?report=enquiries">Download enquiries CSV</Link>
        </Button>
        <Button asChild variant="default" size="sm">
          <Link href="/api/admin/reports/export?report=applications">
            Download applications CSV
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Enquiries, last 30 days" value={enquiriesLast30} />
        <StatCard label="Vendor applications, last 30 days" value={recentApplications} />
        <StatCard label="Failed emails" value={emailFailures} />
        <StatCard label="Failed Meta events" value={metaFailures} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl tracking-[-0.015em]">Enquiries by status</h2>
          <StatusList
            rows={ENQUIRY_STATUSES.map((status) => ({
              label: status.toLowerCase().replace(/_/g, ' '),
              count: statusCounts.get(status) ?? 0,
            }))}
          />
        </section>

        <section className="border border-border bg-card p-5">
          <h2 className="font-serif text-xl tracking-[-0.015em]">Applications by status</h2>
          <StatusList
            rows={(['NEW', 'REVIEWING', 'APPROVED', 'REJECTED'] as const).map((status) => ({
              label: status.toLowerCase(),
              count: applicationCounts.get(status) ?? 0,
            }))}
          />
        </section>
      </div>

      <section className="border border-border bg-card p-5">
        <h2 className="font-serif text-xl tracking-[-0.015em]">Most-enquired listings</h2>
        {topListings.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No enquiries yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {topListings.map((row) => {
              const listing = listingById.get(row.listingId);
              return (
                <li key={row.listingId} className="flex items-center justify-between gap-3 py-2">
                  <span className="truncate text-sm">
                    {listing?.name ?? row.listingId}
                    {listing
                      ? ` · ${listing.primaryCategory.name}, ${listing.primaryLocation.name}`
                      : ''}
                  </span>
                  <span className="font-mono text-sm tabular-nums">{row._count._all}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminReportsPage() {
  return (
    <div>
      <PageHeader
        title="Reports"
        description="The numbers an operator needs without writing SQL: demand, supply pipeline and integration health. CSV downloads cover the raw rows."
      />
      <Suspense
        fallback={
          <div className="mt-8 flex flex-col gap-4">
            <Skeleton className="h-10 w-64 rounded-none" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-24 rounded-none" />
              ))}
            </div>
            <Skeleton className="h-64 w-full rounded-none" />
          </div>
        }
      >
        <ReportsContent />
      </Suspense>
    </div>
  );
}
