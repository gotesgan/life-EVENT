import Link from 'next/link';

import { cn } from '@/lib/utils';

export type AccountSection = 'overview' | 'enquiries' | 'profile';

const LINKS: ReadonlyArray<{ id: AccountSection; href: string; label: string }> = [
  { id: 'overview', href: '/account', label: 'Overview' },
  { id: 'enquiries', href: '/account/enquiries', label: 'My enquiries' },
  { id: 'profile', href: '/account/profile', label: 'Profile' },
];

/**
 * The three account destinations, as real links.
 *
 * A Server Component with an explicit `active` prop rather than a pathname hook:
 * the active tab is already known where the page is rendered, so this costs no
 * client JavaScript and cannot mismatch during hydration.
 */
export function AccountNav({ active }: { active: AccountSection }) {
  return (
    <nav aria-label="Account" className="mt-6 border-b border-border">
      <ul className="flex gap-1">
        {LINKS.map((link) => {
          const isActive = link.id === active;
          return (
            <li key={link.id}>
              <Link
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  '-mb-px inline-block border-b-2 px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
