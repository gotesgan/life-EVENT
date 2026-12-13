'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/shadcn/accordion';
import { Button } from '@/components/shadcn/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/shadcn/sheet';
import { cn } from '@/lib/utils';
import {
  LIST_VENUE_LINK,
  PRIMARY_NAV,
  UTILITY_LINKS,
  VENUE_TYPES,
  activeNavHref,
} from './navigation';

/**
 * The phone navigation.
 *
 * A sheet rather than a dropdown: the venue types need descriptions and city
 * cuts, which a 320px dropdown cannot carry. The accordion keeps the five types
 * collapsed until asked for, so the first screen is still a short list.
 */
export function MobileNav() {
  const pathname = usePathname();
  const activeHref = activeNavHref(pathname);
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(92vw,380px)] gap-0 p-0">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="font-serif text-xl">Menu</SheetTitle>
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto px-5 py-4" aria-label="Mobile">
          <Accordion type="single" collapsible className="border-t border-border">
            <AccordionItem value="venues">
              <AccordionTrigger className="py-3 text-sm">Venues</AccordionTrigger>
              <AccordionContent className="pb-2">
                <ul className="flex flex-col">
                  {VENUE_TYPES.map((type) => (
                    <li key={type.id}>
                      <Link
                        href={type.href}
                        onClick={close}
                        className="flex flex-col gap-0.5 border-l-2 border-transparent py-2 pl-3 hover:border-accent hover:bg-muted/50"
                      >
                        <span className="text-sm font-medium">{type.label}</span>
                        <span className="text-xs text-muted-foreground">{type.description}</span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/categories/venues"
                      onClick={close}
                      className="mt-1 block py-2 text-xs font-medium text-foreground underline-offset-4 hover:underline"
                    >
                      All venues
                    </Link>
                  </li>
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <ul className="flex flex-col border-t border-border">
            {PRIMARY_NAV.filter((link) => link.label !== 'Venues').map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className={cn(
                    'block border-b border-border py-3 text-sm font-medium',
                    activeHref === link.href ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <ul className="mt-6 flex flex-col gap-2">
            {UTILITY_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-2 border-t border-border p-5">
          <Button asChild variant="accent" className="w-full">
            <Link href={LIST_VENUE_LINK.href} onClick={close}>
              {LIST_VENUE_LINK.label}
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/account" onClick={close}>
              Your account
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
