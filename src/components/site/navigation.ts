/**
 * Venue-first navigation, in one place.
 *
 * The product is a venue marketplace: a visitor arrives knowing the *kind* of
 * venue they want — a banquet hall, a destination estate, a lawn — and the city
 * is the second question. The header therefore leads with venue types and
 * treats the wider vendor catalogue as one secondary link, not a mega menu.
 *
 * ## What is real
 *
 * Every `href` below resolves to a route or a validated directory filter:
 *
 * - venue types map to seeded categories (`banquet-halls`,
 *   `lawns-and-farmhouses`, `hotels-and-resorts`) or to the corporate-venues
 *   category for convention centres;
 * - `destination-weddings` is a curated landing page over the destination
 *   cities that already exist in the catalogue — no schema change;
 * - city cuts are `/vendors?category=…&location=…`, the same contract
 *   `searchQuerySchema` validates.
 *
 * ## Why static
 *
 * The nav ships inside the server-rendered header: no fetch, no spinner, no
 * layout shift. A curated list is deliberate — the seed has more categories
 * than a clean header should carry.
 */

export interface NavLink {
  href: string;
  label: string;
}

/** One venue type in the mega menu's left rail. */
export interface VenueType {
  id: string;
  label: string;
  href: string;
  /** One line under the label in the rail. */
  description: string;
  /** The capacity band shown as a mono label in the pane. */
  capacity: string;
  /** The category slug the directory filter expects. */
  categorySlug: string;
  /** City cuts of this venue type. */
  cities: readonly NavLink[];
}

/** Cities with a live landing page (`/cities/<slug>`). */
export const CITIES = [
  { slug: 'mumbai', label: 'Mumbai' },
  { slug: 'pune', label: 'Pune' },
  { slug: 'new-delhi', label: 'New Delhi' },
  { slug: 'bengaluru', label: 'Bengaluru' },
  { slug: 'jaipur', label: 'Jaipur' },
  { slug: 'lonavala', label: 'Lonavala' },
] as const;

/** Destination cities for the curated destination-weddings page. */
export const DESTINATION_CITIES = [
  { slug: 'jaipur', label: 'Jaipur', note: 'Palace and haveli venues' },
  { slug: 'lonavala', label: 'Lonavala', note: 'Hill estates and resorts' },
  { slug: 'pune', label: 'Pune', note: 'Farmhouse and lawn venues' },
] as const;

function cityCuts(categorySlug: string): NavLink[] {
  return [
    { href: `/vendors?category=${categorySlug}`, label: 'Anywhere in India' },
    ...CITIES.map((city) => ({
      href: `/vendors?category=${categorySlug}&location=${city.slug}`,
      label: city.label,
    })),
  ];
}

/**
 * The five venue types the header carries.
 *
 * Order is deliberate: banquet halls are the volume category, destination
 * weddings the aspirational one, and convention centres the B2B edge. A visitor
 * scanning the rail should be able to place themselves in the first two.
 */
export const VENUE_TYPES: readonly VenueType[] = [
  {
    id: 'banquet-halls',
    label: 'Banquet Halls',
    href: '/categories/banquet-halls',
    description: 'Indoor, air-conditioned halls with in-house catering.',
    capacity: '120–800 guests',
    categorySlug: 'banquet-halls',
    cities: cityCuts('banquet-halls'),
  },
  {
    id: 'destination-weddings',
    label: 'Destination Weddings',
    href: '/destinations',
    description: 'Palaces, estates and resorts for a wedding weekend.',
    capacity: '80–400 guests',
    categorySlug: 'venues',
    cities: DESTINATION_CITIES.map((city) => ({
      href: `/vendors?category=venues&location=${city.slug}`,
      label: city.label,
    })),
  },
  {
    id: 'lawns-and-farmhouses',
    label: 'Lawns & Farmhouses',
    href: '/categories/lawns-and-farmhouses',
    description: 'Open-air lawns and farmhouse venues.',
    capacity: '150–1,000 guests',
    categorySlug: 'lawns-and-farmhouses',
    cities: cityCuts('lawns-and-farmhouses'),
  },
  {
    id: 'hotels-and-resorts',
    label: 'Hotels & Resorts',
    href: '/categories/hotels-and-resorts',
    description: 'Hotels and resorts with rooms for outstation guests.',
    capacity: '100–1,200 guests',
    categorySlug: 'hotels-and-resorts',
    cities: cityCuts('hotels-and-resorts'),
  },
  {
    id: 'convention-centres',
    label: 'Convention Centres',
    href: '/categories/corporate-venues',
    description: 'Conference centres and business hotels with AV on site.',
    capacity: '200–2,000 guests',
    categorySlug: 'corporate-venues',
    cities: cityCuts('corporate-venues'),
  },
];

/** The header's top-level items. `Venues` opens the mega menu; the rest navigate. */
export const PRIMARY_NAV: readonly NavLink[] = [
  { href: '/categories/venues', label: 'Venues' },
  { href: '/cities', label: 'Cities' },
  { href: '/vendors', label: 'Vendors' },
];

/** Utility strip links — the returning visitor's shortcuts. */
export const UTILITY_LINKS: readonly NavLink[] = [
  { href: '/track', label: 'Track an enquiry' },
  { href: '/contact', label: 'Contact' },
];

/** The supply-side entry point, kept beside the demand-side one. */
export const LIST_VENUE_LINK: NavLink = { href: '/partner-with-us', label: 'List your venue' };

/** Footer columns, derived from the same venue types. */
export const FOOTER_VENUE_LINKS: readonly NavLink[] = VENUE_TYPES.map(({ href, label }) => ({
  href,
  label,
}));

export const FOOTER_COMPANY: readonly NavLink[] = [
  { href: '/about', label: 'About' },
  { href: '/team', label: 'Team' },
  { href: '/contact', label: 'Contact' },
  { href: '/partner-with-us', label: 'List your venue' },
  { href: '/track', label: 'Track an enquiry' },
];

export const FOOTER_LEGAL: readonly NavLink[] = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
];

/* -------------------------------------------------------------------------- */
/* Current-page matching                                                       */
/* -------------------------------------------------------------------------- */

function pathOf(href: string): string {
  return href.split('?')[0];
}

/** True when `pathname` is `href`'s route, or sits underneath it. */
export function matchesPath(pathname: string, href: string): boolean {
  const path = pathOf(href);
  return pathname === path || pathname.startsWith(`${path}/`);
}

/**
 * The venue type that owns `pathname`, if any.
 *
 * Scored by the longest matching route so `/categories/banquet-halls` credits
 * Banquet Halls rather than the `/categories/venues` catch-all.
 */
export function activeVenueTypeId(pathname: string): string | null {
  let bestId: string | null = null;
  let bestLength = 0;

  for (const type of VENUE_TYPES) {
    const path = pathOf(type.href);
    if (matchesPath(pathname, type.href) && path.length > bestLength) {
      bestId = type.id;
      bestLength = path.length;
    }
  }

  return bestId;
}

/** The single top-level item that owns `pathname`. */
export function activeNavHref(pathname: string): string | null {
  if (activeVenueTypeId(pathname) || matchesPath(pathname, '/categories')) {
    return '/categories/venues';
  }

  for (const link of PRIMARY_NAV) {
    if (matchesPath(pathname, link.href)) return link.href;
  }

  return null;
}
