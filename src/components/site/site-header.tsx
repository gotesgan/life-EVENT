import { Suspense } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { AccountMenu, AccountMenuFallback } from './account-menu';
import { HeaderNav } from './header-nav';
import { MobileNav } from './mobile-nav';
import { ThemeToggle } from './theme-toggle';
import { LIST_VENUE_LINK, UTILITY_LINKS } from './navigation';

/**
 * The site header, venues first.
 *
 * Two tiers, both quiet: a mono utility strip for the returning visitor, then a
 * single bar carrying the wordmark, the venue navigation and the account
 * action. The vendor catalogue is one link — the product is venues, and a
 * header that lists every vendor category is a sitemap, not a signpost.
 *
 * **No backdrop blur.** A `backdrop-filter` on the header would create a
 * containing block for the mega menu's `position: fixed` panel and trap it
 * inside the bar. The header is opaque instead.
 *
 * **Server-rendered chrome.** The wordmark, the nav and the utility strip are
 * static. Only the account affordance reads the session, so it sits behind
 * `<Suspense>` and the header paints immediately.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background [--site-header-height:64px] lg:[--site-header-height:108px]">
      <div className="hidden border-b border-border bg-muted/50 lg:block">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-6">
          <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            Venues with published prices · 18 cities
          </p>
          <ul className="flex items-center gap-6">
            {UTILITY_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 lg:h-[72px] lg:gap-6 lg:px-6">
        <Suspense fallback={<div className="size-10 lg:hidden" aria-hidden />}>
          <MobileNav />
        </Suspense>

        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Life Events — home">
          <span className="size-2.5 bg-accent" aria-hidden />
          <span className="font-serif text-[22px] leading-none tracking-[-0.02em]">
            Life Events
          </span>
        </Link>

        <Suspense fallback={<div className="hidden h-9 flex-1 lg:block" aria-hidden />}>
          <HeaderNav />
        </Suspense>

        <div className="ml-auto flex items-center gap-1">
          <Button asChild variant="ghost" size="icon" aria-label="Search the directory">
            <Link href="/vendors">
              <Search className="size-4" />
            </Link>
          </Button>
          <ThemeToggle />
          <Button asChild variant="outline" size="sm" className="hidden lg:inline-flex">
            <Link href={LIST_VENUE_LINK.href}>{LIST_VENUE_LINK.label}</Link>
          </Button>
          <Suspense fallback={<AccountMenuFallback />}>
            <AccountMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
