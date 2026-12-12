import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Send } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { PageHeader } from '@/components/ui/PageHeader';
import { AccountNav } from '@/components/account/AccountNav';
import { EnquiryStatusBadge } from '@/components/account/EnquiryStatusBadge';
import { contactMethodLabel } from '@/components/account/contact-method';
import { SiteShell } from '@/components/site/site-shell';
import { SignOutButton } from '@/components/site/sign-out-button';
import { getCurrentActor } from '@/lib/auth/actor';
import { formatDate, pluralise } from '@/lib/format';
import { getAccountOverview } from '@/server/services/account.service';
import { listCustomerEnquiries } from '@/server/services/enquiry.service';

/**
 * Per-user, request-time page: there is nothing to prerender into a shared
 * shell, so the segment is explicitly allowed to block rather than pretending to
 * be instant.
 */
export const instant = false;

export const metadata: Metadata = {
  title: 'Your account',
  description:
    'Your enquiry counts, the details we hold, and the enquiries you sent most recently.',
  robots: { index: false, follow: false },
};

function Stat({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <li className="border border-border bg-card p-5">
      <p className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">{label}</p>
      <p className="mt-2 font-mono text-3xl leading-none font-medium tracking-[-0.03em]">{value}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p>
    </li>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

export default async function AccountOverviewPage() {
  const actor = await getCurrentActor();
  if (actor.kind === 'anonymous') redirect('/sign-in?next=%2Faccount');

  const [overview, recent] = await Promise.all([
    getAccountOverview(actor.user.id),
    listCustomerEnquiries(actor.user.id, { page: 1, pageSize: 3 }),
  ]);

  const firstName = overview.user.name.trim().split(/\s+/)[0] || 'there';
  const memberSince = formatDate(overview.user.memberSince);
  const recentCount = recent.data.length;

  return (
    <SiteShell>
      <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="Your account"
          title={`Hello, ${firstName}`}
          description="Everything you have sent us, and every detail we hold about your account, in one place."
          actions={<SignOutButton showLabel />}
        />

        <AccountNav active="overview" />

        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat
            label="Enquiries sent"
            value={overview.stats.totalEnquiries}
            hint={`${pluralise(overview.stats.totalEnquiries, 'enquiry', 'enquiries')} from this account`}
          />
          <Stat
            label="In progress"
            value={overview.stats.activeEnquiries}
            hint="Still being worked on with one or more businesses"
          />
          <Stat
            label="Closed or booked"
            value={overview.stats.completedEnquiries}
            hint="Finished, cancelled or confirmed bookings"
          />
        </ul>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="border border-border bg-card p-6">
            <h2 className="font-serif text-xl tracking-[-0.015em]">Account details</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              The details we keep, and what each one is used for.
            </p>

            <dl className="mt-4 divide-y divide-border border-t border-border">
              <DetailRow label="Name">{overview.user.name || 'Not set'}</DetailRow>
              <DetailRow label="Email">
                <span className="block">{overview.user.email}</span>
                <span className="mt-1 block text-xs text-subtle">
                  This address identifies your account and is read-only here. Changing it needs a
                  verification step we do not ship yet — contact us and we will do it for you.
                </span>
              </DetailRow>
              <DetailRow label="Phone">
                <span className="block">{overview.profile.phone ?? 'Not added yet'}</span>
                <span className="mt-1 block text-xs text-subtle">
                  Used only to reach you about enquiries you send.
                </span>
              </DetailRow>
              <DetailRow label="City">{overview.profile.city?.name ?? 'Not set'}</DetailRow>
              <DetailRow label="Preferred contact">
                {contactMethodLabel(overview.profile.preferredContactMethod)}
              </DetailRow>
              <DetailRow label="Email updates">
                {overview.profile.marketingConsent ? 'Subscribed' : 'Not subscribed'}
              </DetailRow>
              <DetailRow label="Member since">{memberSince ?? 'Unknown'}</DetailRow>
            </dl>

            <div className="mt-5">
              <Button asChild variant="outline" size="sm">
                <Link href="/account/profile">Edit your details</Link>
              </Button>
            </div>
          </section>

          <section className="border border-border bg-card p-6">
            <h2 className="font-serif text-xl tracking-[-0.015em]">Most recent enquiries</h2>
            {recentCount === 0 ? null : (
              <p className="mt-1 text-xs text-muted-foreground">
                {`${recentCount} of ${recent.pagination.totalItems} shown, with the stage each one has reached.`}
              </p>
            )}

            {recentCount === 0 ? (
              <div className="mt-6 border border-border bg-muted/40 p-6 text-center">
                <Send className="mx-auto size-5 text-subtle" aria-hidden />
                <p className="mt-3 font-serif text-lg">You have not sent an enquiry yet</p>
                <p className="mx-auto mt-1 max-w-[46ch] text-sm text-muted-foreground">
                  Choose the businesses you are interested in and describe your event once. You will
                  be able to follow each reply here.
                </p>
                <Button asChild className="mt-4">
                  <Link href="/vendors">Browse venues</Link>
                </Button>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-border border-t border-border">
                {recent.data.map((enquiry) => (
                  <li key={enquiry.referenceCode} className="py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/account/enquiries/${encodeURIComponent(enquiry.referenceCode)}`}
                        className="font-mono text-sm font-medium underline-offset-4 hover:underline"
                      >
                        {enquiry.referenceCode}
                      </Link>
                      <EnquiryStatusBadge status={enquiry.status} label={enquiry.statusLabel} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(enquiry.createdAt) ?? 'Unknown date'} ·{' '}
                      {enquiry.listings.map((listing) => listing.name).join(', ')}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {enquiry.statusDescription}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/vendors">Send a new enquiry</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/account/enquiries">See all enquiries</Link>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
