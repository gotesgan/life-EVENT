import { Suspense, type ReactNode } from 'react';

import { MobileTabBar } from './mobile-tab-bar';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/**
 * Page chrome for the migrated public pages: skip link, header, `<main>`,
 * footer, and the phone-only quick-action bar.
 *
 * The tab bar lives outside `<main>` because it is chrome: it must not scroll
 * with the content it is pinned above. `pb-16` on the main element reserves the
 * bar's height so the last section is never hidden behind it.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="pb-16 lg:pb-0">
        {children}
      </main>
      <SiteFooter />
      <Suspense fallback={null}>
        <MobileTabBar />
      </Suspense>
    </div>
  );
}
