import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { Inbox, Plus } from 'lucide-react';

import { Button } from '@/components/ui';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/shadcn/skeleton';
import { adminGetEnquiryMetrics } from '@/server/services/admin-enquiry.service';
import { adminListListings } from '@/server/services/listing.service';
import { ADMIN_STATUS_ORDER } from '@/server/domain/enquiry-status';
import { describeError } from './_lib/errors';
import { RetryState } from '@/components/admin/RetryState';
import { StatTile } from '@/components/admin/StatTile';
import { AdminTableRegion } from '@/components/admin/AdminTable';
import { RECENT_LISTING_COLUMNS } from '@/components/admin/ListingCells';
import {
  ENQUIRY_LABELS,
  ENQUIRY_TONES,
  ENQUIRY_VARIANTS,
  labelFor,
} from '@/components/admin/status';

export const metadata = { title: 'Overview' };

function TableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="flex flex-col gap-2 border border-border bg-card p-4">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-8 w-full rounded-none" />
      ))}
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <div>
      <PageHeader
        title="Overview"
        description="Where the operation stands right now — enquiry volume, triage backlog and the listings that were touched most recently."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="default">
              <Link href="/admin/enquiries">
                <Inbox className="size-4" aria-hidden />
                Open inbox
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/listings/new">
                <Plus className="size-4" aria-hidden />
                New listing
              </Link>
            </Button>
          </div>
        }
      />

      <Suspense
        fallback={
          <div className="mt-8 flex flex-col gap-6">
            <TableSkeleton rows={2} />
            <TableSkeleton rows={5} />
          </div>
        }
      >
        <OverviewContent />
      </Suspense>
    </div>
  );
}

async function OverviewContent() {
  // Request-time by definition: this data is per-request (metrics are relative
  // to "now", and the panel is authenticated). `connection()` also prevents the
  // `Date.now()` inside the metrics service from being evaluated during
  // prerendering, which `cacheComponents` rejects as an unstable value.
  await connection();

  const [metricsResult, listingsResult] = await Promise.allSettled([
    adminGetEnquiryMetrics(),
    adminListListings({ page: 1, pageSize: 5 }),
  ]);

  if (metricsResult.status === 'rejected') {
    return (
      <RetryState
        title="Could not load the operational metrics"
        detail={describeError(metricsResult.reason)}
      />
    );
  }

  const metrics = metricsResult.value;
  const listings = listingsResult.status === 'fulfilled' ? listingsResult.value : null;
  const countByStatus = new Map(metrics.byStatus.map((row) => [row.status, row.count]));

  return (
    <div>
      {/*
        Metrics row.

        Every label names exactly what is counted, because on this screen the
        difference between "enquiries" and "provider leads" is the difference
        between two different queues. Each tile carries a source note; a reader
        who does not know where a number comes from cannot act on it.
      */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatTile
          label="Total enquiries"
          value={metrics.total}
          hint="Every enquiry ever received, in all statuses."
        />
        <StatTile
          label="New enquiries in the last 7 days"
          value={metrics.newLast7Days}
          tone="brand"
          hint="Arrived in the trailing seven days, including any already triaged."
        />
        <StatTile
          label="Unassigned provider leads"
          value={metrics.unassigned}
          tone={metrics.unassigned > 0 ? 'warning' : 'default'}
          hint="Open leads with no administrator assigned — the backlog to clear."
        />
        <StatTile
          label="Enquiries flagged as duplicates"
          value={metrics.flaggedDuplicates}
          tone={metrics.flaggedDuplicates > 0 ? 'warning' : 'default'}
          hint="Flagged for review. A flag is a suspicion, not a deletion."
        />
        <StatTile
          label="Enquiries converted"
          value={metrics.conversionRate}
          unit="%"
          tone="success"
          hint="Converted divided by all enquiries. A rate, so it moves when either number moves."
        />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="border border-border bg-card p-5">
          <SectionHeading
            title="Enquiries by status"
            level={2}
            description="The enquiry's overall status, recomputed from its provider leads."
          />
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {ADMIN_STATUS_ORDER.map((status) => {
              const count = countByStatus.get(status) ?? 0;
              return (
                <li key={status} className="flex items-center justify-between gap-3 py-2">
                  <StatusBadge
                    tone={ENQUIRY_TONES[status] ?? 'neutral'}
                    variant={ENQUIRY_VARIANTS[status] ?? 'soft'}
                    size="sm"
                    dot
                  >
                    {labelFor(ENQUIRY_LABELS, status)}
                  </StatusBadge>
                  <span className="font-mono text-sm">{count}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="border border-border bg-card p-5">
          <SectionHeading
            title="Top categories by enquiry"
            level={2}
            description="Where demand is actually landing, across the five busiest categories."
          />
          {metrics.topCategories.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                size="sm"
                title="No enquiries yet"
                description="Once customers send enquiries, the categories receiving them appear here."
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border border-t border-border">
              {metrics.topCategories.map((category) => (
                <li key={category.slug} className="flex items-center justify-between gap-3 py-2">
                  <Link
                    href={`/admin/listings?q=${encodeURIComponent(category.name)}`}
                    title={category.name}
                    className="truncate text-sm underline-offset-4 hover:underline"
                  >
                    {category.name}
                  </Link>
                  <span className="font-mono text-sm">{category.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            title="Recently updated listings"
            level={2}
            description="Ordered by the last edit, not by when the listing was created."
          />
          <Button asChild size="sm" variant="subtle">
            <Link href="/admin/listings">All listings</Link>
          </Button>
        </div>

        <div className="mt-4">
          {listings === null ? (
            <RetryState
              title="Could not load recent listings"
              detail={describeError(
                listingsResult.status === 'rejected' ? listingsResult.reason : null,
              )}
            />
          ) : listings.rows.length === 0 ? (
            <EmptyState
              icon={<Plus className="size-5" aria-hidden />}
              title="No listings yet"
              description="Create the first listing — it is saved as a draft until you publish it."
              primaryAction={
                <Button asChild>
                  <Link href="/admin/listings/new">
                    <Plus className="size-4" aria-hidden />
                    New listing
                  </Link>
                </Button>
              }
            />
          ) : (
            <AdminTableRegion>
              <DataTable
                caption="Five most recently updated listings"
                columns={RECENT_LISTING_COLUMNS}
                rows={listings.rows}
                getRowKey={(row) => row.id}
                minWidth={980}
              />
            </AdminTableRegion>
          )}
        </div>
      </section>
    </div>
  );
}
