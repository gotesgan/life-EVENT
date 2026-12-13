import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * Semantic tones, not colour names. Every tone resolves to a token pair so a
 * page never names a hue.
 *
 * `info` is an alias of `brand`: the palette contains one action colour, so
 * inventing a second hue for a single badge would break the system.
 */
export type StatusTone = 'neutral' | 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export type StatusVariant = 'solid' | 'soft' | 'outline';
export type StatusSize = 'sm' | 'md';

export interface StatusBadgeProps {
  children: ReactNode;
  tone?: StatusTone;
  variant?: StatusVariant;
  size?: StatusSize;
  /** Leading dot: a second, non-colour channel for status (WCAG 1.4.1). */
  dot?: boolean;
  className?: string;
}

const SOLID: Record<StatusTone, string> = {
  neutral: 'bg-muted-foreground text-background',
  brand: 'bg-foreground text-background',
  accent: 'bg-accent text-accent-foreground',
  success: 'bg-emerald-700 text-white',
  warning: 'bg-amber-500 text-black',
  danger: 'bg-destructive text-destructive-foreground',
  info: 'bg-foreground text-background',
};

const SOFT: Record<StatusTone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  brand: 'bg-foreground/10 text-foreground',
  accent: 'bg-accent/15 text-accent-strong',
  success: 'bg-emerald-50 text-emerald-800',
  warning: 'bg-amber-50 text-amber-800',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-foreground/10 text-foreground',
};

const OUTLINE: Record<StatusTone, string> = {
  neutral: 'border-border text-muted-foreground',
  brand: 'border-foreground/30 text-foreground',
  accent: 'border-accent/40 text-accent-strong',
  success: 'border-emerald-300 text-emerald-800',
  warning: 'border-amber-300 text-amber-800',
  danger: 'border-destructive/40 text-destructive',
  info: 'border-foreground/30 text-foreground',
};

/**
 * A typed status pill.
 *
 * Colour is never the sole carrier of meaning — pass `dot` when the status
 * matters without its label.
 */
export function StatusBadge({
  children,
  tone = 'neutral',
  variant = 'soft',
  size = 'md',
  dot = false,
  className,
}: StatusBadgeProps) {
  const palette = variant === 'solid' ? SOLID : variant === 'outline' ? OUTLINE : SOFT;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border border-transparent font-mono font-medium tracking-[0.08em] whitespace-nowrap uppercase',
        size === 'sm' ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]',
        palette[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
