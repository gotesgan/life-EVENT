import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { Check } from 'lucide-react';

import { PageHeader } from '@/components/ui/PageHeader';
import { SiteShell } from '@/components/site/site-shell';
import { VendorApplicationForm } from '@/components/vendor/VendorApplicationForm';
import { TourLauncher } from '@/components/tour/TourLauncher';
import { VENDOR_TOUR } from '@/lib/tours/vendor-tour';
import { listCategories } from '@/server/services/catalog.service';

export const metadata: Metadata = {
  title: 'List your business',
  description:
    'Register a wedding or event business on Life Events. Tell us the business name, what kind of vendor you are, a contact number and what you offer.',
  alternates: { canonical: '/partner-with-us' },
};

const REASONS: readonly { title: string; body: string }[] = [
  {
    title: 'Enquiries, not phone calls',
    body: 'Every lead arrives as a written enquiry with the event date, guest count and requirements already attached.',
  },
  {
    title: 'You control what is published',
    body: 'Prices, capacity and facilities are yours to publish or withhold. Nothing is invented on your behalf.',
  },
  {
    title: 'No fee to apply',
    body: 'Send the form and the team calls the number you give. Listing is free while the launch catalogue is being built.',
  },
];

const STEPS: readonly string[] = [
  'Send this form — four fields, no documents yet.',
  'We call the number you gave to confirm the business.',
  'Your listing is built with the prices and details you choose.',
];

/** Vendor types are the catalogue's leaf categories — the concrete businesses. */
async function VendorTypeOptions() {
  await connection();

  // `listCategories()` returns the tree, so the leaf options are the children of
  // every root — the concrete businesses a vendor can identify as.
  const roots = await listCategories();
  const leaves = roots
    .flatMap((category) => category.children)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <VendorApplicationForm
      vendorTypes={leaves.map((category) => ({ value: category.slug, label: category.name }))}
    />
  );
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-16 animate-pulse bg-muted" />
      ))}
    </div>
  );
}

export default function PartnerWithUsPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="For venues and vendors"
          title="List your business on Life Events"
          description="Reach couples and companies who are already comparing published prices. Send the short form and the team gets in touch."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'List your business' }]}
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="flex flex-col border border-border bg-muted/40 p-6">
            <h2 className="font-serif text-xl tracking-[-0.015em]">Why list with us</h2>

            <ul className="mt-4 flex flex-col gap-4">
              {REASONS.map((reason) => (
                <li key={reason.title} className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center border border-border bg-background text-accent-strong"
                  >
                    <Check className="size-3" />
                  </span>
                  <div>
                    <h3 className="text-sm font-medium">{reason.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      {reason.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-border pt-4">
              <h3 className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
                Who can list
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Venues, photographers and film-makers, planners and decorators, caterers, beauty
                artists, entertainers, stationers, rental and transport businesses — and corporate
                suppliers for conferences, launches and team offsites.
              </p>
            </div>

            <div className="mt-auto border-t border-border pt-4" data-tour="vendor-form-steps">
              <h3 className="font-mono text-[10px] tracking-[0.12em] text-subtle uppercase">
                What happens next
              </h3>
              <ol className="mt-2 flex flex-col gap-1.5">
                {STEPS.map((step, index) => (
                  <li key={step} className="flex gap-2 text-sm text-muted-foreground">
                    <span className="font-mono text-[10px] text-accent-strong">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="border border-border bg-card p-6 shadow-card" data-tour="vendor-form">
            <h2 className="font-serif text-xl tracking-[-0.015em]">Register your business</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Four fields. No catalogue documents, no payment details, no account.
            </p>
            <div className="mt-3">
              <TourLauncher
                tour={VENDOR_TOUR}
                mode="standalone"
                label="Show me how this works"
                variant="default"
                size="xs"
              />
            </div>
            <div className="mt-5">
              <Suspense fallback={<FormSkeleton />}>
                <VendorTypeOptions />
              </Suspense>
            </div>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
