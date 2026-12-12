export interface JumpNavItem {
  /** Target id of a section rendered on the same page. */
  id: string;
  label: string;
}

/**
 * In-page jump navigation for a long profile.
 *
 * A plain anchor list (no JavaScript), sticky beneath the header. It is only
 * rendered with sections that actually exist on the page, so a link can never
 * point at nothing.
 */
export function ProfileJumpNav({ items }: { items: readonly JumpNavItem[] }) {
  if (items.length < 3) return null;

  return (
    <nav
      aria-label="Sections on this page"
      className="sticky top-[var(--site-header-height)] z-20 -mx-4 border-y border-border bg-background/95 px-4 backdrop-blur lg:mx-0 lg:px-0"
    >
      <ul className="flex gap-1 overflow-x-auto py-2">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="inline-block px-3 py-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
