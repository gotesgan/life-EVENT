import { Suspense } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';

import { Button } from '@/components/ui';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Surface } from '@/components/ui/Surface';
import { Skeleton } from '@/components/shadcn/skeleton';
import { isAppError } from '@/lib/errors';
import { formatDate, formatDateTime, formatPriceRange } from '@/lib/format';
import { adminGetEnquiry } from '@/server/services/admin-enquiry.service';
import type { AdminEnquiryDetail } from '@/server/dto/enquiry.dto';
import { describeError } from '../../_lib/errors';
import { RetryState } from '@/components/admin/RetryState';
import { EnquiryStatusBadge } from '@/components/admin/EnquiryCells';
import { EnquiryStatusControl } from '@/components/admin/EnquiryStatusControl';
import { EnquiryAssignControl } from '@/components/admin/EnquiryAssignControl';
import { EnquiryNotesPanel } from '@/components/admin/EnquiryNotesPanel';
import { EnquiryDuplicateToggle } from '@/components/admin/EnquiryDuplicateToggle';
import { EnquiryActivityList } from '@/components/admin/EnquiryActivityList';
import { CONTACT_METHOD_LABELS, labelFor } from '@/components/admin/status';
import { assigneeSelectOptions } from '../_lib/options';

export const metadata = { title: 'Enquiry' };

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[150px_1fr]">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div>
      <Suspense
        fallback={
          <div className="mt-6 flex flex-col gap-4">
            <Skeleton className="h-24 w-full rounded-none" />
            <Skeleton className="h-64 w-full rounded-none" />
          </div>
        }
      >
        <EnquiryDetail id={id} />
      </Suspense>
    </div>
  );
}

async function EnquiryDetail({ id }: { id: string }) {
  // Request-time by definition: the panel is authenticated and the record is
  // identified by a route parameter. Calling `connection()` also keeps the
  // relative-date formatting below off the prerender path.
  await connection();

  let enquiry: AdminEnquiryDetail;
  let admins: Awaited<ReturnType<typeof assigneeSelectOptions>>;
  try {
    [enquiry, admins] = await Promise.all([adminGetEnquiry(id), assigneeSelectOptions()]);
  } catch (error) {
    if (isAppError(error) && error.code === 'NOT_FOUND') notFound();
    return <RetryState title="Could not load this enquiry" detail={describeError(error)} />;
  }

  const leads = enquiry.listings.map((lead) => ({
    value: lead.enquiryListingId,
    label: lead.name,
  }));

  const budget = formatPriceRange({
    priceMin: enquiry.budgetMin,
    priceMax: enquiry.budgetMax,
    priceUnit: null,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Customer enquiry"
        title={enquiry.referenceCode}
        description={`${enquiry.contactName} · received ${formatDateTime(enquiry.createdAt) ?? '—'}`}
        breadcrumbs={[
          { label: 'Enquiries', href: '/admin/enquiries' },
          { label: enquiry.referenceCode },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <EnquiryStatusBadge status={enquiry.status} />
            {enquiry.isPotentialDuplicate ? (
              <StatusBadge tone="warning" size="sm">
                Possible duplicate
              </StatusBadge>
            ) : null}
          </div>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Surface padding="md" tone="raised" as="section">
          <SectionHeading
            title="Customer brief"
            level={2}
            description="What the customer sent, including the consent record that authorises contact."
          />

          <div className="mt-5 flex flex-col gap-6">
            <div>
              <SectionHeading title="Contact" level={3} />
              <dl className="mt-2 divide-y divide-border border-t border-border">
                <DetailRow label="Name">{enquiry.contactName}</DetailRow>
                <DetailRow label="Email">
                  <a
                    href={`mailto:${enquiry.contactEmail}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {enquiry.contactEmail}
                  </a>
                </DetailRow>
                <DetailRow label="Phone">
                  <a
                    href={`tel:${enquiry.contactPhone}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {enquiry.contactPhone}
                  </a>
                </DetailRow>
                <DetailRow label="Preferred method">
                  {labelFor(CONTACT_METHOD_LABELS, enquiry.contactMethod)}
                </DetailRow>
                <DetailRow label="City">{enquiry.contactCityName ?? '—'}</DetailRow>
              </dl>
            </div>

            <div>
              <SectionHeading title="Event" level={3} />
              <dl className="mt-2 divide-y divide-border border-t border-border">
                <DetailRow label="Event type">{enquiry.eventTypeName ?? '—'}</DetailRow>
                <DetailRow label="Event date">
                  {formatDate(enquiry.eventDate) ?? 'Not yet decided'}
                </DetailRow>
                <DetailRow label="Guests">
                  {enquiry.guestCount === null ? '—' : String(enquiry.guestCount)}
                </DetailRow>
                <DetailRow label="Budget">{budget ?? 'Not specified'}</DetailRow>
                <DetailRow label="Referral source">{enquiry.referralSource ?? '—'}</DetailRow>
              </dl>
            </div>

            <div>
              <SectionHeading title="Requirements" level={3} />
              <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-muted-foreground">
                {enquiry.requirements ?? 'The customer did not add any notes.'}
              </p>
            </div>

            <div>
              <SectionHeading
                title="Consent and provenance"
                level={3}
                description="The record that lets this platform contact the customer."
              />
              <dl className="mt-2 divide-y divide-border border-t border-border">
                <DetailRow label="Privacy accepted">
                  {enquiry.consentPrivacy ? 'Yes' : 'No — contact is not authorised'}
                </DetailRow>
                <DetailRow label="Policy version">{enquiry.consentPolicyVersion ?? '—'}</DetailRow>
                <DetailRow label="Accepted at">
                  {formatDateTime(enquiry.consentedAt) ?? '—'}
                </DetailRow>
                <DetailRow label="Submitter fingerprint">
                  <span className="font-mono text-xs break-all">
                    {enquiry.submittedIpHash ?? 'Not recorded'}
                  </span>
                </DetailRow>
              </dl>
            </div>
          </div>
        </Surface>

        <div className="flex flex-col gap-6">
          <Surface padding="md" tone="raised" as="section">
            <SectionHeading
              title="Provider leads"
              level={2}
              description="Each business this brief was sent to has its own status, assignee and history."
            />

            <div className="mt-5 flex flex-col gap-4">
              {enquiry.listings.length === 0 ? (
                <p className="text-sm text-muted-foreground">This enquiry has no provider leads.</p>
              ) : (
                enquiry.listings.map((lead) => {
                  const leadActivity = enquiry.activities.filter(
                    (activity) =>
                      activity.listingName === lead.name && activity.type === 'STATUS_CHANGED',
                  );

                  return (
                    <Surface key={lead.enquiryListingId} padding="md" tone="muted" as="article">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium">{lead.name}</p>
                          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                            /vendors/{lead.slug}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <EnquiryStatusBadge status={lead.status} />
                          <Button asChild variant="default" size="sm">
                            <Link href={`/vendors/${lead.slug}`} target="_blank" rel="noreferrer">
                              View on site
                            </Link>
                          </Button>
                          <Button asChild variant="default" size="sm">
                            <Link href={`/admin/listings/${lead.listingId}`}>Edit listing</Link>
                          </Button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-col gap-2">
                        <p className="text-xs text-muted-foreground">
                          Assignee: {lead.assignedAdminName ?? 'Unassigned'}
                        </p>

                        {/*
                          The SLA columns (firstContactedAt, sharedWithProviderAt,
                          convertedAt, lostAt) and the lost reason / provider
                          response note are not part of `AdminEnquiryDetail`, so
                          this card shows the timestamp the activity log actually
                          records instead of inventing the missing fields.
                        */}
                        {leadActivity[0] ? (
                          <p className="text-xs text-muted-foreground">
                            Latest recorded status change: {leadActivity[0].fromStatus ?? '—'} →{' '}
                            {leadActivity[0].toStatus ?? '—'} at{' '}
                            {formatDateTime(leadActivity[0].at) ?? '—'}
                          </p>
                        ) : null}

                        <EnquiryStatusControl
                          enquiryId={enquiry.id}
                          enquiryListingId={lead.enquiryListingId}
                          currentStatus={lead.status}
                          listingName={lead.name}
                        />
                      </div>
                    </Surface>
                  );
                })
              )}
            </div>
          </Surface>

          <Surface padding="md" tone="raised" as="section">
            <SectionHeading
              title="Ownership"
              level={2}
              description="Who is responsible for this enquiry."
            />
            <div className="mt-5 flex flex-col gap-4">
              <EnquiryAssignControl
                enquiryId={enquiry.id}
                currentAssigneeId={enquiry.assignment?.assignedAdminId ?? null}
                currentAssigneeName={enquiry.assignment?.assignedAdminName ?? null}
                admins={admins}
              />
              <EnquiryDuplicateToggle
                enquiryId={enquiry.id}
                isPotentialDuplicate={enquiry.isPotentialDuplicate}
              />
            </div>
          </Surface>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Surface padding="md" tone="raised" as="section">
          <SectionHeading
            title="Internal notes"
            level={2}
            description="Private follow-up notes for the team."
          />
          <div className="mt-4">
            <EnquiryNotesPanel enquiryId={enquiry.id} notes={enquiry.notes} leads={leads} />
          </div>
        </Surface>

        <Surface padding="md" tone="raised" as="section">
          <SectionHeading
            title="Activity history"
            level={2}
            description="Everything that has happened to this enquiry, including what the customer can see."
          />
          <div className="mt-4">
            <EnquiryActivityList activities={enquiry.activities} />
          </div>
        </Surface>
      </div>
    </div>
  );
}
