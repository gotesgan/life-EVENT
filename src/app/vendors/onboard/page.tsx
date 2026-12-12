import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';

import { BrandMark } from '@/components/ui/BrandMark';
import { getServerEnv } from '@/lib/env';
import { VendorOnboardingForm } from '@/components/vendor/VendorOnboardingForm';
import { listCategories, listLocations } from '@/server/services/catalog.service';
import { resolveVendorInvite } from '@/server/services/vendor-invite.service';

export const metadata: Metadata = {
  title: 'Vendor onboarding',
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ t?: string | string[] }>;

function tokenFrom(params: { t?: string | string[] }): string | null {
  const value = Array.isArray(params.t) ? params.t[0] : params.t;
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/**
 * A terminal state for the link: invalid, expired, revoked or already submitted.
 * Presented as its own centred card inside the onboarding shell, not as an error
 * page of the public site.
 */
function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-lg border border-border bg-card p-8">
      <p className="font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
        Vendor onboarding
      </p>
      <h1 className="mt-3 font-serif text-3xl leading-tight tracking-[-0.03em]">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

/** The quiet facts a vendor needs before filling the form. */
const CHECKLIST = [
  'The business name, category and city you want to appear in.',
  'A contact person, phone number and email the team can verify.',
  'What you offer, in your own words — services, capacity, anything a customer should know.',
] as const;

const NEXT_STEPS = [
  { step: '01', label: 'Send your details', note: 'This form' },
  { step: '02', label: 'The team reviews', note: 'Prices and wording checked' },
  { step: '03', label: 'Your listing goes live', note: 'Customers can enquire' },
] as const;

/**
 * The private onboarding flow behind a vendor invite link.
 *
 * Deliberately **not** wrapped in `SiteShell`: this is an app-like onboarding
 * surface for a business, not a page of the marketplace. It keeps a minimal
 * branded header and no footer or public navigation, so a vendor never feels
 * they have wandered into the customer-facing site mid-task.
 *
 * No account, no login: the token is the credential. Every terminal state the
 * link can be in gets its own sentence — expired, revoked, already submitted,
 * invalid — because "something went wrong" tells a vendor nothing.
 */
async function InviteContent({ searchParams }: { searchParams: SearchParams }) {
  // Request-time only: a token in the URL must never be part of a prerendered
  // shell, and the invite state is checked against the database on every load.
  await connection();

  const token = tokenFrom(await searchParams);
  if (!token) {
    return (
      <Message
        title="This link is incomplete"
        body="Open the link exactly as it was sent to you. If it still does not work, reply to the email and we will send a new one."
      />
    );
  }

  const invite = await resolveVendorInvite(token);

  if (invite.state === 'invalid') {
    return (
      <Message
        title="This link is not valid"
        body="Check that you copied the whole link. If it still does not open, reply to the email and we will send a new one."
      />
    );
  }
  if (invite.state === 'expired') {
    return (
      <Message
        title="This link has expired"
        body="For security, onboarding links last fourteen days. Reply to the email and the team will send a fresh one."
      />
    );
  }
  if (invite.state === 'revoked') {
    return (
      <Message
        title="This link was withdrawn"
        body="The team has closed this invite. Reply to the email if you still want your business listed."
      />
    );
  }
  if (invite.state === 'submitted') {
    return (
      <Message
        title="Your details are already with us"
        body="This form has been submitted. The team reviews it and publishes the listing after checking prices and photos."
      />
    );
  }

  const [roots, cities] = await Promise.all([listCategories(), listLocations({ type: 'CITY' })]);

  const vendorTypes = roots
    .flatMap((category) => category.children)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((category) => ({ value: category.slug, label: category.name }));

  const expiry = invite.expiresAt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
      <aside aria-label="About this form">
        <p className="font-mono text-[10px] tracking-[0.16em] text-accent-strong uppercase">
          Vendor onboarding
        </p>
        <h1 className="mt-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-[1.03] tracking-[-0.03em]">
          Add the details of your business
        </h1>
        <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
          This is what appears on your public listing. The team reviews it before publishing, so
          check the prices and description carefully. Nothing is published without your approval of
          these details.
        </p>

        <div className="mt-8 border-t border-border pt-5">
          <h2 className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
            What you will need
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span aria-hidden className="mt-0.5 text-accent-strong">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <ol
          aria-label="What happens next"
          className="mt-6 flex flex-col gap-3 border-t border-border pt-5"
        >
          {NEXT_STEPS.map((item) => (
            <li key={item.step} className="flex items-start gap-3">
              <span aria-hidden className="font-mono text-[10px] text-accent-strong">
                {item.step}
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium">{item.label}</span>
                <span className="text-xs text-muted-foreground">{item.note}</span>
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-xs leading-relaxed text-subtle">
          This private link is single-use and expires on {expiry}. Only the team and you can open
          it.
        </p>
      </aside>

      <section className="border border-border bg-card p-6 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
              Private intake
            </p>
            <h2 className="mt-1 font-serif text-2xl tracking-[-0.02em]">Listing details</h2>
          </div>
          <span className="border border-border px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
            Draft
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Everything here can be changed after the team reviews it. Nothing is sent to customers
          yet.
        </p>

        <div className="mt-6">
          <VendorOnboardingForm
            token={token}
            maxUploadBytes={getServerEnv().MEDIA_MAX_UPLOAD_BYTES}
            vendorTypes={vendorTypes}
            cities={cities.map((city) => ({ value: city.slug, label: city.name }))}
            defaults={{
              businessName: invite.businessName,
              contactEmail: invite.email,
            }}
          />
        </div>
      </section>
    </div>
  );
}

export default function VendorOnboardPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/*
        A minimal app header: brand + what this surface is. No public navigation,
        no utility strip, and deliberately no footer — this flow ends with the
        vendor's own success card, not the marketplace's chrome.
      */}
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 lg:px-6">
          <Link href="/" aria-label="Life Events — home">
            <BrandMark size="sm" />
          </Link>
          <span aria-hidden className="text-subtle">
            /
          </span>
          <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            Vendor onboarding
          </span>
          <span className="ml-auto border border-border px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] text-subtle uppercase">
            Private link
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
        <Suspense fallback={<div className="h-96 animate-pulse bg-muted" aria-hidden />}>
          <InviteContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
