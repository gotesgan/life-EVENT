import Link from 'next/link';

import { FOOTER_COMPANY, FOOTER_LEGAL, FOOTER_VENUE_LINKS, type NavLink } from './navigation';

function LinkColumn({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <div>
      <h2 className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">{title}</h2>
      <ul className="mt-4 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Site footer.
 *
 * Every link resolves to a page this codebase ships. No year in the copyright
 * line: `new Date()` is synchronous IO and would throw while the static shell is
 * prerendered under `cacheComponents`.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2"
              aria-label="Life Events — home"
            >
              <span className="size-2.5 bg-accent" aria-hidden />
              <span className="font-serif text-2xl leading-none tracking-[-0.02em]">
                Life Events
              </span>
            </Link>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-muted-foreground">
              Banquet halls, destination estates and open lawns across India — with published
              prices, capacity and verification status on every listing.
            </p>
          </div>

          <LinkColumn title="Venues" links={FOOTER_VENUE_LINKS} />
          <LinkColumn title="Life Events" links={FOOTER_COMPANY} />
          <LinkColumn title="Legal" links={FOOTER_LEGAL} />
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Life Events — moments to cherish.</p>
          <p>Prices and availability are published by each venue.</p>
        </div>
      </div>
    </footer>
  );
}
