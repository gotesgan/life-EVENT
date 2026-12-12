import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * The HTML elements a `Surface` may render as.
 *
 * Deliberately a closed union rather than `ElementType`: a Surface must be a
 * plain box, and allowing an arbitrary component would let a caller smuggle in
 * styles this primitive is supposed to own.
 */
export type SurfaceElement =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'main'
  | 'header'
  | 'footer'
  | 'nav'
  | 'form'
  | 'figure'
  | 'li';

export type SurfaceTone =
  'base' | 'raised' | 'muted' | 'sunken' | 'brand' | 'accent' | 'success' | 'warning' | 'danger';

export type SurfacePadding = 'none' | 'sm' | 'md' | 'lg';
export type SurfaceRadius = 'control' | 'card';

export interface SurfaceProps {
  children: ReactNode;
  /** Surface elevation step, or a tinted panel for callouts and summaries. */
  tone?: SurfaceTone;
  padding?: SurfacePadding;
  radius?: SurfaceRadius;
  bordered?: boolean;
  /** Applies the card shadow. Shadow is for *raised* content only. */
  elevated?: boolean;
  /** Polymorphic element, e.g. `'article'`, `'aside'`, `'section'`. */
  as?: SurfaceElement;
  className?: string;
  id?: string;
  /**
   * Optional `data-tour` anchor for the guided tours. Surfaces do not spread
   * arbitrary props by design, so the one attribute the product needs to address
   * a panel from outside is declared explicitly.
   */
  'data-tour'?: string;
}

const TONE: Record<SurfaceTone, string> = {
  base: 'bg-background text-foreground',
  raised: 'bg-card text-card-foreground',
  muted: 'bg-muted text-foreground',
  sunken: 'bg-muted/60 text-foreground',
  brand: 'bg-foreground text-background',
  accent: 'bg-accent/10 text-foreground',
  success: 'bg-emerald-50 text-emerald-950',
  warning: 'bg-amber-50 text-amber-950',
  danger: 'bg-destructive/10 text-foreground',
};

const PADDING: Record<SurfacePadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-8',
};

const RADIUS: Record<SurfaceRadius, string> = {
  control: 'rounded-sm',
  card: 'rounded-none',
};

/**
 * The panel primitive. Pages compose this instead of restyling a card by hand,
 * which is what keeps border colour, radius and elevation consistent.
 *
 * The new design language is sharp: a card is a rectangle with a hairline, not
 * a floating rounded tile. `radius="card"` therefore resolves to no radius;
 * `control` keeps the 2px control radius.
 */
export function Surface({
  children,
  tone = 'raised',
  padding = 'md',
  radius = 'card',
  bordered = true,
  elevated = false,
  as,
  className,
  id,
  'data-tour': dataTour,
}: SurfaceProps) {
  const Comp = as ?? 'div';

  return (
    <Comp
      id={id}
      data-tour={dataTour}
      className={cn(
        TONE[tone],
        PADDING[padding],
        RADIUS[radius],
        bordered && 'border border-border',
        elevated && 'shadow-card',
        className,
      )}
    >
      {children}
    </Comp>
  );
}
