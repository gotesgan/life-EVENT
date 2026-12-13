import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { Badge } from '@/components/shadcn/badge';
import { Button } from '@/components/shadcn/button';
import { PageHeader } from '@/components/ui/PageHeader';
import { AccountNav } from '@/components/account/AccountNav';
import { CancelEnquiryButton } from '@/components/account/CancelEnquiryButton';
import { EnquiryStatusBadge } from '@/components/account/EnquiryStatusBadge';
import { EnquiryStatusTimeline } from '@/components/account/EnquiryStatusTimeline';
import { contactMethodLabel } from '@/components/account/contact-method';
import { SiteShell } from '@/components/site/site-shell';
import { getCurrentActor } from '@/lib/auth/actor';
import { NotFoundError } from '@/lib/errors';
import { formatDate, formatPriceRange } from '@/lib/format';
import { getCustomerEnquiry } from '@/server/services/enquiry.service';

export const instant = false;

interface EnquiryPageProps {
  params: Promise<{ referenceCode: string }>;
}

export async function generateMetadata({ params }: EnquiryPageProps): Promise<Metadata> {
  const { referenceCode } = await params;
  return {
    title: `Enquiry ${referenceCode.toUpperCase()}`,
    description: 'The current stage, history and businesses on one of your enquiries.',
    robots: { index: false, follow: false },
  };
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[140px_1fr]">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

export default async function AccountEnquiryDetailPage({ params }: EnquiryPageProps) {
  const { referenceCode: rawReferenceCode } = await params;
  // Reference codes are stored upper-case; normalising here keeps a pasted
  // lower-case code working exactly as it does through the JSON API.
  const referenceCode = rawReferenceCode.trim().toUpperCase();

  const actor = await getCurrentActor();
  if (actor.kind === 'anonymous') {
    redirect(
      `/sign-in?next=${encodeURIComponent(`/account/enquiries/${encodeURIComponent(referenceCode)}`)}`,
    );
  }

  let enquiry;
  try {
    enquiry = await getCustomerEnquiry(actor.user.id, referenceCode);
  } catch (error) {
    // An enquiry that is not this account's is indistinguishable from one that
    // does not exist — that is the point of the ownership clause in the query.
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  const budget = formatPriceRange({
    priceMin: enquiry.budgetMin,
    priceMax: enquiry.budgetMax,
    priceUnit: null,
  });

  return (
    <SiteShell>
      <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="Reference code"
          title={enquiry.referenceCode}
          description="Quote this reference code if you contact us about this enquiry. It works together with the email address on the account."
          breadcrumbs={[
            { label: 'Account', href: '/account' },
            { label: 'My enquiries', href: '/account/enquiries' },
            { label: enquiry.referenceCode },
          ]}
        />

        <AccountNav active="enquiries" />

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-6">
            <section className="border border-border bg-card p-6">
              <h2 className="font-serif text-xl tracking-[-0.015em]">Where this enquiry stands</h2>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <EnquiryStatusBadge status={enquiry.status} label={enquiry.statusLabel} size="md" />
                <p className="text-xs text-muted-foreground">
                  Sent {formatDate(enquiry.createdAt) ?? 'on an unknown date'}
                </p>
              </div>
              <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
                {enquiry.statusDescription}
              </p>

              <dl className="mt-4 divide-y divide-border border-t border-border">
                <DetailRow label="Event">
                  {enquiry.eventTypeName ?? <span className="text-subtle">Not specified</span>}
                  {enquiry.eventDate
                    ? ` · ${formatDate(enquiry.eventDate) ?? 'unknown date'}${
                        enquiry.eventDateFlexible ? ' (flexible)' : ''
                      }`
                    : ' · date not fixed'}
                </DetailRow>
                <DetailRow label="Guests">
                  {enquiry.guestCount ? (
                    `${enquiry.guestCount} guests`
                  ) : (
                    <span className="text-subtle">Not specified</span>
                  )}
                </DetailRow>
                <DetailRow label="Budget">
                  {budget ?? <span className="text-subtle">Not specified</span>}
                </DetailRow>
              </dl>
            </section>

            <section className="border border-border bg-card p-6">
              <h2 className="font-serif text-xl tracking-[-0.015em]">
                {enquiry.listings.length === 1 ? 'The business' : 'The businesses'}
              </h2>

              <ul className="mt-4 divide-y divide-border border-t border-border">
                {enquiry.listings.map((listing) => {
                  const contact = listing.contact;
                  const hasContact = Boolean(
                    contact.phone || contact.email || contact.whatsapp || contact.website,
                  );

                  return (
                    <li key={listing.listingId} className="py-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/vendors/${encodeURIComponent(listing.slug)}`}
                            className="text-sm font-medium underline-offset-4 hover:underline"
                          >
                            {listing.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {[listing.categoryName, listing.locationName]
                              .filter(Boolean)
                              .join(' · ') || 'Category not recorded'}
                          </p>
                        </div>
                        <Badge variant="outline" className="gap-1.5">
                          <span className="size-1.5 rounded-full bg-current" aria-hidden />
                          {listing.statusLabel}
                        </Badge>
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {listing.statusDescription}
                      </p>

                      {hasContact ? (
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-xs">
                          <span className="font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
                            Contact
                          </span>
                          {contact.phone ? (
                            <a
                              href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                              className="underline-offset-4 hover:underline"
                            >
                              {contact.phone}
                            </a>
                          ) : null}
                          {contact.email ? (
                            <a
                              href={`mailto:${contact.email}`}
                              className="underline-offset-4 hover:underline"
                            >
                              {contact.email}
                            </a>
                          ) : null}
                          {contact.whatsapp ? (
                            <a
                              href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}
                              rel="noreferrer noopener"
                              target="_blank"
                              className="underline-offset-4 hover:underline"
                            >
                              WhatsApp
                            </a>
                          ) : null}
                          {contact.website ? (
                            <a
                              href={contact.website}
                              rel="noreferrer noopener"
                              target="_blank"
                              className="underline-offset-4 hover:underline"
                            >
                              Website
                            </a>
                          ) : null}
                        </div>
                      ) : (
                        <div className="mt-3 border border-border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                          <span className="mb-1 block font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
                            Contact details not shown yet
                          </span>
                          {contact.message ??
                            'This business keeps its contact details off the public page. We will share them with you as the enquiry progresses.'}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="border border-border bg-card p-6">
              <h2 className="font-serif text-xl tracking-[-0.015em]">History</h2>
              <div className="mt-4">
                <EnquiryStatusTimeline entries={enquiry.timeline} />
              </div>
            </section>
          </div>

          <aside className="flex flex-col gap-6">
            <section className="border border-border bg-card p-6">
              <h2 className="font-serif text-xl tracking-[-0.015em]">The details you gave us</h2>
              <dl className="mt-3 divide-y divide-border border-t border-border">
                <DetailRow label="Name">{enquiry.contactName}</DetailRow>
                <DetailRow label="Email">{enquiry.contactEmail}</DetailRow>
                <DetailRow label="Phone">{enquiry.contactPhone}</DetailRow>
                <DetailRow label="Contact by">
                  {contactMethodLabel(enquiry.contactMethod)}
                </DetailRow>
                <DetailRow label="City">
                  {enquiry.contactCityName ?? <span className="text-subtle">Not specified</span>}
                </DetailRow>
                <DetailRow label="Your brief">
                  {enquiry.requirements ? (
                    enquiry.requirements
                  ) : (
                    <span className="text-subtle">No brief was added.</span>
                  )}
                </DetailRow>
              </dl>
            </section>

            <section className="border border-border bg-card p-6">
              <h2 className="font-serif text-xl tracking-[-0.015em]">Cancel this enquiry</h2>
              {enquiry.canCancel ? (
                <>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    You can withdraw this enquiry while the businesses are still being contacted.
                  </p>
                  <div className="mt-4">
                    <CancelEnquiryButton referenceCode={enquiry.referenceCode} />
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  This enquiry can no longer be cancelled from your account because a business is
                  already in contact with you. Reply to their message instead — or contact us and we
                  will close it for you.
                </p>
              )}
            </section>

            <Button asChild variant="outline" size="sm">
              <Link href="/account/enquiries">Back to all enquiries</Link>
            </Button>
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
