import { Suspense } from 'react';
import { connection } from 'next/server';

import { prisma } from '@/lib/db';
import { getAdminUrl, getServerEnv } from '@/lib/env';
import { formatDateTime } from '@/lib/format';
import { Button } from '@/components/ui';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/shadcn/skeleton';
import { getSettings } from '@/server/services/settings.service';
import { TourLauncher, TourResetButton } from '@/components/tour/TourLauncher';
import { ADMIN_TOUR } from '@/lib/tours/admin-tour';
import {
  saveEmailSettingsAction,
  saveMetaSettingsAction,
  saveSiteSettingsAction,
  sendMetaTestAction,
} from './actions';

export const metadata = { title: 'Settings' };

const SAVED_LABEL: Record<string, string> = {
  site: 'Site settings saved.',
  email: 'Email settings saved.',
  meta: 'Meta settings saved.',
};

const ERROR_LABEL: Record<string, string> = {
  site: 'The site settings were not saved. Check the hero URL and expiry values.',
  email: 'The email settings were not saved. Use a valid from address and reply-to.',
  meta: 'The Meta settings were not saved. A Pixel ID is numeric and the test code is alphanumeric.',
};

const INPUT_CLASS =
  'h-10 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30';
const LABEL_CLASS = 'font-mono text-[9px] tracking-[0.12em] text-subtle uppercase';

function Notice({ saved, error, metaTest }: { saved?: string; error?: string; metaTest?: string }) {
  if (metaTest) {
    return (
      <div
        className={
          metaTest === 'SENT'
            ? 'border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900'
            : 'border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900'
        }
      >
        {metaTest === 'SENT'
          ? 'Test event accepted by Meta. Check Events Manager → Test events.'
          : metaTest === 'SKIPPED'
            ? 'Meta is not configured yet, so no test event was sent.'
            : 'Meta rejected the test event. Check the token, pixel ID and the event log below.'}
      </div>
    );
  }

  if (error && ERROR_LABEL[error]) {
    return (
      <div className="border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        {ERROR_LABEL[error]}
      </div>
    );
  }

  if (saved && SAVED_LABEL[saved]) {
    return (
      <div className="border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        {SAVED_LABEL[saved]}
      </div>
    );
  }

  return null;
}

function Card({
  title,
  body,
  children,
  tone = 'raised',
  ...rest
}: {
  title: string;
  body: React.ReactNode;
  children?: React.ReactNode;
  tone?: 'raised' | 'muted';
  'data-tour'?: string;
}) {
  return (
    <section
      className={
        tone === 'muted'
          ? 'border border-border bg-muted/40 p-6'
          : 'border border-border bg-card p-6'
      }
      {...rest}
    >
      <h2 className="font-serif text-xl tracking-[-0.015em]">{title}</h2>
      <p className="mt-1 max-w-[80ch] text-sm leading-relaxed text-muted-foreground">{body}</p>
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}

function LogList({
  title,
  empty,
  rows,
}: {
  title: string;
  empty: string;
  rows: ReadonlyArray<{ id: string; status: string; main: string; at: Date }>;
}) {
  return (
    <div className="mt-6 border-t border-border pt-4">
      <h3 className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-2 py-2">
              <StatusBadge
                tone={
                  row.status === 'SENT' ? 'success' : row.status === 'FAILED' ? 'danger' : 'neutral'
                }
                variant="soft"
                size="sm"
              >
                {row.status.toLowerCase()}
              </StatusBadge>
              <span className="min-w-0 flex-1 truncate text-xs">{row.main}</span>
              <span className="font-mono text-[10px] text-subtle">{formatDateTime(row.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function SettingsContent({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; metaTest?: string }>;
}) {
  await connection();

  const params = await searchParams;
  const env = getServerEnv();
  const adminUrl = getAdminUrl();
  const settings = await getSettings();

  const [emailLogs, metaLogs] = await Promise.all([
    prisma.emailLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.metaEventLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
  ]);

  return (
    <div className="mt-8 flex flex-col gap-6">
      <Notice saved={params.saved} error={params.error} metaTest={params.metaTest} />

      <Card
        title="Guided tour"
        body="A two-minute walkthrough of the whole loop: onboarding a vendor, approving the draft listing and answering the first enquiry. It moves between pages as it goes, can be left at any point with Esc, and never changes any data. The vendor-facing walkthrough lives on the public /partner-with-us page."
      >
        <div className="flex flex-wrap gap-2">
          <TourLauncher tour={ADMIN_TOUR} label="Start the admin walkthrough" />
          <TourResetButton tours={[ADMIN_TOUR]} />
        </div>
      </Card>

      <Card
        title="Site"
        body="The home hero and the public contact address. Changes apply on the next page load."
      >
        <form action={saveSiteSettingsAction} className="flex flex-col gap-3">
          <label className={LABEL_CLASS} htmlFor="heroVideoUrl">
            Hero video URL
          </label>
          <input
            id="heroVideoUrl"
            name="heroVideoUrl"
            className={INPUT_CLASS}
            defaultValue={settings.site.heroVideoUrl}
            placeholder="https://…/hero.mp4"
          />

          <label className={LABEL_CLASS} htmlFor="heroVideoSegmentEndSeconds">
            Loop at (seconds)
          </label>
          <input
            id="heroVideoSegmentEndSeconds"
            name="heroVideoSegmentEndSeconds"
            className={INPUT_CLASS}
            type="number"
            min={1}
            max={120}
            defaultValue={settings.site.heroVideoSegmentEndSeconds}
          />

          <label className={LABEL_CLASS} htmlFor="contactEmail">
            Public contact email
          </label>
          <input
            id="contactEmail"
            name="contactEmail"
            className={INPUT_CLASS}
            type="email"
            defaultValue={settings.site.contactEmail ?? ''}
            placeholder="hello@lifeevents.example"
          />

          <label className={LABEL_CLASS} htmlFor="announcement">
            Announcement bar (optional)
          </label>
          <input
            id="announcement"
            name="announcement"
            className={INPUT_CLASS}
            defaultValue={settings.site.announcement ?? ''}
            maxLength={280}
          />

          <div>
            <Button type="submit" size="sm">
              Save site settings
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title="Email"
        body={
          <>
            Outbound notifications go through Resend when{' '}
            <code className="font-mono text-xs">
              {env.RESEND_API_KEY ? 'RESEND_API_KEY is set' : 'RESEND_API_KEY is missing'}
            </code>
            . Without a key every message is recorded as skipped, so nothing fails silently.
          </>
        }
      >
        <form action={saveEmailSettingsAction} className="flex flex-col gap-3">
          <label className={LABEL_CLASS} htmlFor="fromAddress">
            From address
          </label>
          <input
            id="fromAddress"
            name="fromAddress"
            className={INPUT_CLASS}
            defaultValue={settings.email.fromAddress}
            placeholder="Life Events <notifications@example.com>"
          />

          <label className={LABEL_CLASS} htmlFor="replyTo">
            Reply-to (optional)
          </label>
          <input
            id="replyTo"
            name="replyTo"
            className={INPUT_CLASS}
            type="email"
            defaultValue={settings.email.replyTo ?? ''}
            placeholder="hello@lifeevents.example"
          />

          <div>
            <Button type="submit" size="sm">
              Save email settings
            </Button>
          </div>
        </form>

        <LogList
          title="Recent email"
          empty="No email has been attempted yet."
          rows={emailLogs.map((log) => ({
            id: log.id,
            status: log.status,
            main: `${log.template} → ${log.to}`,
            at: log.createdAt,
          }))}
        />
      </Card>

      <Card
        title="Meta Pixel & Conversions API"
        body={
          <>
            The Pixel fires in the browser after analytics consent. The Conversions API sends the
            same <code className="font-mono text-xs">Lead</code> event server-side with the enquiry
            reference as <code className="font-mono text-xs">event_id</code>, so Meta deduplicates
            the pair. Emails, phones and names are hashed before they leave the server, and the
            token is stored encrypted.
          </>
        }
        data-tour="settings-integrations"
      >
        <form action={saveMetaSettingsAction} className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={settings.meta.enabled}
              className="size-4 border border-input"
            />
            Send events to Meta
          </label>

          <label className={LABEL_CLASS} htmlFor="pixelId">
            Pixel ID
          </label>
          <input
            id="pixelId"
            name="pixelId"
            className={INPUT_CLASS}
            defaultValue={settings.meta.pixelId ?? ''}
            inputMode="numeric"
            placeholder="123456789012345"
          />

          <label className={LABEL_CLASS} htmlFor="testEventCode">
            Test event code (optional)
          </label>
          <input
            id="testEventCode"
            name="testEventCode"
            className={INPUT_CLASS}
            defaultValue={settings.meta.testEventCode ?? ''}
            placeholder="TEST12345"
          />

          <label className={LABEL_CLASS} htmlFor="capiToken">
            Conversions API token — stored encrypted, never shown again
          </label>
          <input
            id="capiToken"
            name="capiToken"
            className={INPUT_CLASS}
            type="password"
            autoComplete="new-password"
            placeholder="Leave blank to keep the stored token, or enter - to clear it"
          />

          <div>
            <Button type="submit" size="sm">
              Save Meta settings
            </Button>
          </div>
        </form>

        <form action={sendMetaTestAction} className="mt-3">
          <Button type="submit" size="sm" variant="default">
            Send test event
          </Button>
        </form>

        <LogList
          title="Recent conversions"
          empty="No Conversions API event has been attempted yet."
          rows={metaLogs.map((log) => ({
            id: log.id,
            status: log.status,
            main: `${log.eventName}${log.eventId ? ` · ${log.eventId}` : ''}${
              log.error ? ` · ${log.error}` : ''
            }`,
            at: log.createdAt,
          }))}
        />
      </Card>

      <Card
        tone="muted"
        title="Admin host"
        body={
          adminUrl
            ? `Host routing is on. The back office is served from ${adminUrl} and public /admin URLs redirect there.`
            : 'Host routing is off. Set ADMIN_URL (e.g. http://admin.localhost.me:3000) to serve the back office from its own hostname. Until then the panel lives at /admin on the public host.'
        }
      />
    </div>
  );
}

export default function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; metaTest?: string }>;
}) {
  return (
    <div>
      <PageHeader
        title="Settings"
        description="Integrations, outbound email and the home hero. Secrets are write-only and encrypted at rest."
      />
      <Suspense
        fallback={
          <div className="mt-8 flex flex-col gap-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-40 w-full rounded-none" />
            ))}
          </div>
        }
      >
        <SettingsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
