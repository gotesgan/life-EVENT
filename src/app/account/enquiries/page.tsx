import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Send } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { PageHeader } from '@/components/ui/PageHeader';
import { AccountNav } from '@/components/account/AccountNav';
import { EnquiryStatusBadge } from '@/components/account/EnquiryStatusBadge';
import {
  EnquiryPagination,
  EnquiryStatusFilters,
  isFilterableStatus,
} from '@/components/account/EnquiryFilters';
import { SiteShell } from '@/components/site/site-shell';
import { getCurrentActor } from '@/lib/auth/actor';
import { buildQuery, clearAllFilters, setPage, type QueryParams } from '@/lib/filter-state';
import { formatDate, pluralise } from '@/lib/format';
import { listCustomerEnquiries } from '@/server/services/enquiry.service';

export const instant = false;

export const metadata: Metadata = {
  title: 'My enquiries',
  description: 'Every enquiry you have sent, filtered by its current stage.',
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 10;

type RawSearchParams = Record<string, string | string[] | undefined>;

/**
 * `searchParams` is a plain record, while the shared filter helpers operate on a
 * single-valued param record. Collapsing repeated keys here means the page can
 * reuse `setSingleValue`, `setPage` and `buildQuery` instead of re-deriving the
 * query string.
 */
function toQueryParams(raw: RawSearchParams): QueryParams {
  const params: QueryParams = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') params[key] = value;
    else if (Array.isArray(value) && value.length > 0) params[key] = value.join(',');
  }
  return params;
}

export default async function AccountEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getCurrentActor();
  if (actor.kind === 'anonymous') redirect('/sign-in?next=%2Faccount%2Fenquiries');

  const params = toQueryParams(await searchParams);

  const requestedPage = Number(params.page);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const status = isFilterableStatus(params.status) ? params.status : null;

  const result = await listCustomerEnquiries(actor.user.id, {
    page,
    pageSize: PAGE_SIZE,
    ...(status ? { status } : {}),
  });

  const { pagination } = result;

  /*
   * A hand-edited `?page=` can point past the end. Rather than render a
   * misleading "no enquiries" empty state, send the visitor to the last real
   * page — the filter helpers rebuild the URL with every other parameter intact.
   */
  if (pagination.totalPages > 0 && page > pagination.totalPages) {
    redirect(`/account/enquiries${buildQuery(setPage(params, pagination.totalPages))}`);
  }

  const hasFilters = status !== null;
  const clearHref = `/account/enquiries${buildQuery(clearAllFilters(params))}`;

  /*
   * The count is stated as a window, not as a total: a page of 10 out of 34 has
   * to say so, or the visitor reads the screen as the whole list.
   */
  const firstShown = result.data.length === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1;
  const lastShown = firstShown === 0 ? 0 : firstShown + result.data.length - 1;

  return (
    <SiteShell>
      <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="Your account"
          title="My enquiries"
          description="Every enquiry this account has sent, most recent first. Each one shows its current stage and the businesses it went to."
        />

        <AccountNav active="enquiries" />

        <EnquiryStatusFilters params={params} active={status} />

        {result.data.length === 0 ? (
          <div className="mt-6 border border-border bg-card p-10 text-center">
            <Send className="mx-auto size-5 text-subtle" aria-hidden />
            {hasFilters ? (
              <>
                <p className="mt-3 font-serif text-2xl">No enquiries with that status</p>
                <p className="mx-auto mt-2 max-w-[52ch] text-sm text-muted-foreground">
                  Nothing on this account is at that stage right now. That is a filter result, not a
                  problem with your account.
                </p>
                <Button asChild className="mt-4">
                  <Link href={clearHref}>Show every enquiry</Link>
                </Button>
              </>
            ) : (
              <>
                <p className="mt-3 font-serif text-2xl">You have not sent an enquiry yet</p>
                <p className="mx-auto mt-2 max-w-[52ch] text-sm text-muted-foreground">
                  Pick the businesses you are interested in, describe your event once, and follow
                  every reply from here.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button asChild>
                    <Link href="/vendors">Browse venues</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/categories">Browse categories</Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <p className="mt-6 text-xs text-muted-foreground">
              {`Showing ${firstShown}–${lastShown} of ${pagination.totalItems} ${pluralise(
                pagination.totalItems,
                'enquiry',
                'enquiries',
              )}${hasFilters ? ' at this stage' : ''}`}
            </p>

            <ul className="mt-3 divide-y divide-border border-y border-border">
              {result.data.map((enquiry) => (
                <li key={enquiry.referenceCode} className="py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/account/enquiries/${encodeURIComponent(enquiry.referenceCode)}`}
                      className="font-mono text-sm font-medium underline-offset-4 hover:underline"
                    >
                      {enquiry.referenceCode}
                    </Link>
                    <EnquiryStatusBadge status={enquiry.status} label={enquiry.statusLabel} />
                  </div>

                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Sent {formatDate(enquiry.createdAt) ?? 'on an unknown date'} ·{' '}
                    {enquiry.listings.length}{' '}
                    {enquiry.listings.length === 1 ? 'business' : 'businesses'}:{' '}
                    {enquiry.listings.map((listing) => listing.name).join(', ')}
                  </p>

                  {enquiry.eventDate ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Event on {formatDate(enquiry.eventDate) ?? 'an unknown date'}
                      {enquiry.eventDateFlexible ? ' (flexible)' : ''}
                      {enquiry.eventTypeName ? ` · ${enquiry.eventTypeName}` : ''}
                    </p>
                  ) : null}

                  <p className="mt-2 max-w-[80ch] text-sm leading-relaxed text-muted-foreground">
                    {enquiry.statusDescription}
                  </p>

                  <div className="mt-3">
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={`/account/enquiries/${encodeURIComponent(enquiry.referenceCode)}`}
                      >
                        View enquiry
                      </Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        <EnquiryPagination
          params={params}
          page={pagination.page}
          totalPages={pagination.totalPages}
        />

        <div className="mt-6">
          <Button asChild variant="ghost" size="sm">
            <Link href="/vendors">Send another enquiry</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
