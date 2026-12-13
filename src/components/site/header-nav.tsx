'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/shadcn/navigation-menu';
import { cn } from '@/lib/utils';
import {
  PRIMARY_NAV,
  VENUE_TYPES,
  activeNavHref,
  activeVenueTypeId,
  type VenueType,
} from './navigation';

/**
 * Desktop navigation: one mega menu for venues, two plain links beside it.
 *
 * The panel is a two-column object — a rail of venue types on the left, the
 * active type's city cuts on the right. Hovering or focusing a rail row swaps
 * the pane; the rail row is itself a link, so a pointer user can either read
 * the pane or go straight to the type page.
 *
 * Radix's `NavigationMenu` owns the hard parts: roving focus, Escape to close,
 * and the `aria-expanded` / `aria-controls` wiring. The panel is rendered
 * without the shared viewport so it can be full-bleed under the header.
 */
export function HeaderNav() {
  const pathname = usePathname();
  const activeHref = activeNavHref(pathname);
  const activeType = activeVenueTypeId(pathname);
  const [hovered, setHovered] = useState<string | null>(null);

  const current = VENUE_TYPES.find((type) => type.id === (hovered ?? activeType)) ?? VENUE_TYPES[0];

  return (
    <NavigationMenu viewport={false} className="hidden max-w-none flex-1 justify-start lg:flex">
      <NavigationMenuList className="justify-start gap-1">
        <NavigationMenuItem>
          <NavigationMenuTrigger
            className={cn(
              'h-9 px-3 text-sm',
              activeHref === '/categories/venues' && 'text-foreground',
            )}
          >
            Venues
          </NavigationMenuTrigger>
          <NavigationMenuContent className="fixed inset-x-0 top-[var(--site-header-height)] z-50 max-h-[calc(100dvh-var(--site-header-height))] w-full overflow-y-auto border-b border-border bg-background p-0 shadow-lift">
            <div className="mx-auto grid max-w-[1440px] grid-cols-[320px_1fr] px-6">
              <div className="border-r border-border py-6 pr-6">
                <p className="mb-3 font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
                  Browse by venue type
                </p>
                <ul className="flex flex-col">
                  {VENUE_TYPES.map((type) => (
                    <li key={type.id}>
                      <Link
                        href={type.href}
                        onMouseEnter={() => setHovered(type.id)}
                        onFocus={() => setHovered(type.id)}
                        className={cn(
                          'group flex flex-col gap-0.5 border-l-2 py-2.5 pl-3 transition-colors',
                          current.id === type.id
                            ? 'border-accent bg-muted/60'
                            : 'border-transparent hover:bg-muted/40',
                        )}
                      >
                        <span className="text-sm font-medium text-foreground">{type.label}</span>
                        <span className="text-xs leading-snug text-muted-foreground">
                          {type.description}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="py-6 pl-8">
                <div className="mb-5 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
                      {current.capacity}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl tracking-[-0.02em]">{current.label}</h2>
                  </div>
                  <Link
                    href={current.href}
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Browse all
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>

                <p className="mb-2 font-mono text-[10px] tracking-[0.16em] text-subtle uppercase">
                  By city
                </p>
                <ul className="grid grid-cols-3 gap-x-6 gap-y-1">
                  {current.cities.map((city) => (
                    <li key={city.href}>
                      <Link
                        href={city.href}
                        className="block py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {city.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-center gap-6 border-t border-border pt-4">
                  <Link
                    href="/categories/venues"
                    className="text-xs font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    All venues
                  </Link>
                  <Link
                    href="/destinations"
                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Destination weddings
                  </Link>
                  <Link
                    href="/vendors?verified=true"
                    className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Top picks
                  </Link>
                </div>
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        {PRIMARY_NAV.filter((link) => link.label !== 'Venues').map((link) => (
          <NavigationMenuItem key={link.href}>
            <Link
              href={link.href}
              className={cn(
                'inline-flex h-9 items-center rounded-sm px-3 text-sm font-medium transition-colors hover:bg-muted',
                activeHref === link.href ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {link.label}
            </Link>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export type { VenueType };
