import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { PageHeader } from '@/components/ui/PageHeader';
import { AccountNav } from '@/components/account/AccountNav';
import { ProfileForm } from '@/components/account/ProfileForm';
import { SiteShell } from '@/components/site/site-shell';
import { getCurrentActor } from '@/lib/auth/actor';
import { getAccountOverview } from '@/server/services/account.service';
import { listLocations } from '@/server/services/catalog.service';

export const instant = false;

export const metadata: Metadata = {
  title: 'Your profile',
  description: 'The details we hold about you and how businesses should contact you.',
  robots: { index: false, follow: false },
};

const STATUS_EXPLANATIONS: Record<string, string> = {
  ACTIVE: 'Your account is in good standing and everything works normally.',
  SUSPENDED:
    'An administrator has paused this account. You can still sign in, but new enquiries are blocked.',
  DEACTIVATED: 'This account has been deactivated. Contact us if you think that is wrong.',
};

function ReadOnlyRow({
  label,
  children,
  note,
}: {
  label: string;
  children: React.ReactNode;
  note: string;
}) {
  return (
    <div className="py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm">
        {children}
        <span className="mt-1 block text-xs leading-relaxed text-subtle">{note}</span>
      </dd>
    </div>
  );
}

export default async function AccountProfilePage() {
  const actor = await getCurrentActor();
  if (actor.kind === 'anonymous') redirect('/sign-in?next=%2Faccount%2Fprofile');

  const [overview, cities] = await Promise.all([
    getAccountOverview(actor.user.id),
    listLocations({ type: 'CITY' }),
  ]);

  /*
   * The canonical option list is the cities, but a profile may already point at a
   * location that is not a `CITY` (the seeded customer's is a locality). Keeping
   * the current value in the list means the control shows its real name and the
   * customer can leave it untouched instead of being silently reassigned.
   */
  const cityOptions = cities.map((city) => ({ value: city.slug, label: city.name }));
  const currentCity = overview.profile.city;
  if (currentCity && !cityOptions.some((option) => option.value === currentCity.slug)) {
    cityOptions.unshift({ value: currentCity.slug, label: currentCity.name });
  }

  return (
    <SiteShell>
      <div className="mx-auto max-w-[1200px] px-4 py-10 lg:px-6">
        <PageHeader
          eyebrow="Your account"
          title="Your profile"
          description="These details appear on the enquiries you send. Change anything here and it applies to every future enquiry."
        />

        <AccountNav active="profile" />

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="border border-border bg-card p-6">
            <h2 className="font-serif text-xl tracking-[-0.015em]">Editable details</h2>
            <div className="mt-5">
              <ProfileForm
                defaultValues={{
                  name: overview.user.name,
                  phone: overview.profile.phone ?? '',
                  citySlug: overview.profile.city?.slug ?? null,
                  preferredContactMethod: overview.profile.preferredContactMethod,
                  marketingConsent: overview.profile.marketingConsent,
                }}
                cities={cityOptions}
              />
            </div>
          </section>

          <aside className="border border-border bg-card p-6">
            <h2 className="font-serif text-xl tracking-[-0.015em]">Read-only details</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              These are set by the system, not by you, so they are shown here rather than as
              disabled inputs.
            </p>

            <dl className="mt-3 divide-y divide-border border-t border-border">
              <ReadOnlyRow
                label="Email"
                note="This address identifies your account. Changing it needs a verification step the MVP does not ship yet, so contact us and an administrator will update it."
              >
                {actor.user.email}
              </ReadOnlyRow>
              <ReadOnlyRow
                label="Role"
                note="Roles are assigned by an administrator and cannot be changed from your account."
              >
                {actor.user.role === 'ADMIN' ? 'Administrator' : 'Customer'}
              </ReadOnlyRow>
              <ReadOnlyRow
                label="Status"
                note={
                  STATUS_EXPLANATIONS[actor.user.status] ??
                  'Account status is managed by an administrator.'
                }
              >
                {actor.user.status.charAt(0) + actor.user.status.slice(1).toLowerCase()}
              </ReadOnlyRow>
              <ReadOnlyRow
                label="Email verified"
                note="Email verification is not part of the MVP, so this stays as it is."
              >
                {overview.user.emailVerified ? 'Yes' : 'Not yet'}
              </ReadOnlyRow>
            </dl>
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
