'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, ClipboardList, Search, User } from 'lucide-react';

import { cn } from '@/lib/utils';
import { matchesPath } from './navigation';

const ITEMS = [
  { href: '/categories/venues', label: 'Venues', icon: Building2 },
  { href: '/vendors', label: 'Search', icon: Search },
  { href: '/track', label: 'Track', icon: ClipboardList },
  { href: '/account', label: 'Account', icon: User },
] as const;

/**
 * The phone-only quick-action bar.
 *
 * Four destinations, each a real route. It sits outside `<main>` because it is
 * chrome: it must not scroll with the content it is pinned above. The active
 * state uses the same `matchesPath` contract as the header, so the two surfaces
 * cannot disagree about which page is current.
 */
export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {ITEMS.map((item) => {
          const active = matchesPath(pathname, item.href);
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium tracking-[0.04em] uppercase transition-colors',
                  active ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-5" aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
