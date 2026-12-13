'use client';

import { type ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  FolderTree,
  Inbox,
  LayoutDashboard,
  MapPin,
  Menu,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sofa,
  Store,
  Tags,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { Badge } from '@/components/shadcn/badge';
import { Button } from '@/components/shadcn/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/shadcn/sheet';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { TourHost } from '@/components/tour/TourHost';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** `inbox` renders the NEW enquiry badge. */
  badge?: 'inbox';
}

const PRIMARY_NAV: NavItem[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/listings', label: 'Listings', icon: Store },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox, badge: 'inbox' },
  { href: '/admin/vendor-applications', label: 'Vendor applications', icon: UserPlus },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

const CATALOGUE_NAV: NavItem[] = [
  { href: '/admin/catalogue/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/catalogue/attributes', label: 'Attributes', icon: SlidersHorizontal },
  { href: '/admin/catalogue/locations', label: 'Locations', icon: MapPin },
  { href: '/admin/catalogue/event-types', label: 'Event types', icon: CalendarDays },
  { href: '/admin/catalogue/amenities', label: 'Amenities', icon: Sofa },
];

const COMPLIANCE_NAV: NavItem[] = [{ href: '/admin/audit', label: 'Audit log', icon: ShieldCheck }];

export interface AdminShellProps {
  children: ReactNode;
  /** Rendered in the header so an administrator can confirm who they are. */
  actorName: string;
  /** Enquiry inbox NEW count; `null` when the count could not be resolved. */
  newEnquiryCount: number | null;
}

function isActivePath(pathname: string, href: string): boolean {
  if (href === '/admin') return pathname === '/admin';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The interactive half of the admin chrome.
 *
 * The Server Component layout owns the authorization decision; this component
 * only draws the shell, so no client code ever decides whether a route is
 * reachable. Nav links are real anchors, so keyboard and middle-click behave.
 *
 * The active row carries three channels, none of them colour alone:
 * `aria-current="page"`, a solid marker bar, and a muted fill. It is
 * deliberately not a primary fill — the action colour stays reserved for the
 * buttons on the page, so "this is where you are" can never be misread as
 * "this does something".
 */
export function AdminShell({ children, actorName, newEnquiryCount }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catalogueOpen, setCatalogueOpen] = useState(pathname.startsWith('/admin/catalogue'));

  const catalogueActive = pathname.startsWith('/admin/catalogue');

  const renderItem = (item: NavItem) => {
    const active = isActivePath(pathname, item.href);
    const Icon = item.icon;

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={active ? 'page' : undefined}
          onClick={() => setMobileOpen(false)}
          className={cn(
            'group relative flex items-center gap-2.5 rounded-sm py-2 pr-2 pl-3 text-sm transition-colors',
            active
              ? 'bg-muted font-medium text-foreground'
              : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
          )}
        >
          <span
            aria-hidden
            className={cn(
              'absolute inset-y-1 left-0 w-0.5',
              active ? 'bg-accent' : 'bg-transparent',
            )}
          />
          <Icon className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{item.label}</span>
          {item.badge === 'inbox' && newEnquiryCount !== null && newEnquiryCount > 0 ? (
            <Badge variant="accent" className="ml-auto" aria-label={`${newEnquiryCount} new`}>
              {newEnquiryCount}
            </Badge>
          ) : null}
        </Link>
      </li>
    );
  };

  const nav = (
    <nav aria-label="Admin sections" className="flex flex-col gap-6 px-3 py-4">
      <ul className="flex flex-col gap-0.5">{PRIMARY_NAV.map(renderItem)}</ul>

      <div>
        <button
          type="button"
          onClick={() => setCatalogueOpen((open) => !open)}
          aria-expanded={catalogueOpen}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-sm py-2 pr-2 pl-3 text-sm transition-colors',
            catalogueActive && !catalogueOpen
              ? 'bg-muted font-medium text-foreground'
              : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
          )}
        >
          <Tags className="size-4 shrink-0" aria-hidden />
          <span className="truncate">Catalogue</span>
          <ChevronDown
            className={cn('ml-auto size-3.5 transition-transform', catalogueOpen && 'rotate-180')}
            aria-hidden
          />
        </button>
        {catalogueOpen ? (
          <ul className="mt-0.5 ml-3 flex flex-col gap-0.5 border-l border-border pl-2">
            {CATALOGUE_NAV.map(renderItem)}
          </ul>
        ) : null}
      </div>

      <div>
        <p className="mb-1 px-3 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
          Compliance
        </p>
        <ul className="flex flex-col gap-0.5">{COMPLIANCE_NAV.map(renderItem)}</ul>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-background px-4 lg:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[min(88vw,300px)] gap-0 p-0">
            <SheetHeader className="border-b border-border px-4 py-3">
              <SheetTitle className="font-serif text-lg">Admin</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto">{nav}</div>
          </SheetContent>
        </Sheet>

        <Link
          href="/admin"
          className="flex items-center gap-2"
          aria-label="Life Events admin — home"
        >
          <span className="size-2.5 bg-accent" aria-hidden />
          <span className="font-serif text-lg leading-none tracking-[-0.02em]">Life Events</span>
        </Link>
        <span className="text-subtle" aria-hidden>
          /
        </span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
          Admin
        </span>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-baseline gap-1.5 sm:flex">
            <span className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
              Signed in
            </span>
            <span className="max-w-40 truncate text-xs font-medium" title={actorName}>
              {actorName}
            </span>
          </div>
          <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
            <Link href="/">
              <ExternalLink className="size-3.5" aria-hidden />
              View public site
            </Link>
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <aside className="fixed inset-y-14 left-0 z-30 hidden w-60 overflow-y-auto border-r border-border bg-muted/30 lg:block">
        {nav}
      </aside>

      <main className="pt-14 lg:pl-60">
        <div className="mx-auto max-w-[1400px] px-4 py-6 lg:px-8">{children}</div>
      </main>

      {/* Lives in the shell, so one tour can cross admin routes without unmounting. */}
      <TourHost />
    </div>
  );
}
