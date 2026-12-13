'use client';

import { forwardRef, type ForwardedRef } from 'react';
import { Button as MantineButton, type ButtonProps as MantineButtonProps } from '@mantine/core';
import { Slot } from '@radix-ui/react-slot';

import { cn } from '@/lib/utils';

/**
 * The canonical variants. A page should name an *intent*, not a colour:
 * `primary` is the one action a section is for, `secondary` is a supporting
 * action beside it, `ghost` is row/card chrome, `danger` destroys something.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'link';

/** Four steps, all on the 4px rhythm. `md` is the default 40px action height. */
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  /**
   * Canonical variant name, or any Mantine variant for backwards compatibility.
   * Mantine's names are normalised at render time, so `variant="default"` and
   * `variant="secondary"` produce the identical button.
   */
  variant?: ButtonVariant | (string & {});
  /** Canonical size. Mantine's `compact-*` names are normalised onto these. */
  size?: ButtonSize | (string & {});
  color?: string;
  /** Polymorphic element, e.g. `component={Link}`. */
  component?: React.ElementType;
  href?: string;
  target?: string;
  rel?: string;
  leftSection?: React.ReactNode;
  rightSection?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  classNames?: Record<string, string>;
  loaderProps?: Record<string, unknown>;
  'data-tour'?: string;
  /** Render the single child as the button root (shadcn-style). */
  asChild?: boolean;
}

/**
 * Why Mantine's variant names are still accepted: 90-odd call sites across the
 * product already pass `variant="default"` / `"subtle"` / `color="red"`. Rather
 * than fork every one of them, the wrapper translates the historical name onto
 * a canonical variant here, so the visual language is decided in exactly one
 * place and the call sites keep compiling. New code should use the canonical
 * names.
 */
const VARIANT_ALIAS: Record<string, ButtonVariant> = {
  filled: 'primary',
  primary: 'primary',
  gradient: 'primary',
  default: 'secondary',
  outline: 'secondary',
  white: 'secondary',
  secondary: 'secondary',
  light: 'soft',
  soft: 'soft',
  subtle: 'ghost',
  transparent: 'ghost',
  ghost: 'ghost',
  link: 'link',
};

/** `red`, `danger` and `error` are the only colours a button may carry. */
const DANGER_COLORS = new Set(['red', 'danger', 'error', 'critical']);

const SIZE_ALIAS: Record<string, ButtonSize> = {
  'compact-xs': 'xs',
  xs: 'xs',
  'compact-sm': 'sm',
  sm: 'sm',
  'compact-md': 'md',
  md: 'md',
  'compact-lg': 'lg',
  lg: 'lg',
  xl: 'lg',
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'border border-input bg-background text-foreground hover:bg-muted',
  soft: 'bg-muted text-foreground hover:bg-muted/80',
  ghost: 'text-foreground hover:bg-muted',
  danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  link: 'text-foreground underline-offset-4 hover:underline',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  xs: 'h-7 px-2 text-xs',
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

function resolveVariant(variant: string | undefined, color: unknown): ButtonVariant {
  if (typeof color === 'string' && DANGER_COLORS.has(color)) return 'danger';
  if (variant && variant in VARIANT_ALIAS) return VARIANT_ALIAS[variant];
  return 'primary';
}

function resolveSize(size: string | undefined): ButtonSize {
  return (size && SIZE_ALIAS[size]) || 'md';
}

function ButtonImpl(
  {
    variant,
    size,
    color,
    className,
    classNames,
    fullWidth,
    asChild = false,
    children,
    ...rest
  }: ButtonProps,
  ref: ForwardedRef<HTMLButtonElement>,
) {
  const resolvedVariant = resolveVariant(typeof variant === 'string' ? variant : undefined, color);
  const resolvedSize = resolveSize(typeof size === 'string' ? size : undefined);

  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap transition-colors outline-none',
    'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:pointer-events-none disabled:opacity-50',
    VARIANT_CLASS[resolvedVariant],
    SIZE_CLASS[resolvedSize],
    fullWidth && 'w-full',
    className,
  );

  if (asChild) {
    return (
      <Slot
        ref={ref as React.Ref<HTMLElement>}
        className={classes}
        {...(rest as Record<string, unknown>)}
      >
        {children}
      </Slot>
    );
  }

  return (
    <MantineButton
      {...(rest as MantineButtonProps)}
      ref={ref}
      // Every visual decision is made by this library, so Mantine's own theme
      // classes must not compete with ours at equal specificity.
      unstyled
      variant={resolvedVariant}
      size={resolvedSize}
      color={undefined}
      fullWidth={fullWidth}
      className={classes}
      classNames={
        {
          inner: 'flex items-center gap-2',
          label: 'inline-flex items-center',
          section: 'inline-flex items-center',
          ...classNames,
        } as MantineButtonProps['classNames']
      }
    >
      {children}
    </MantineButton>
  );
}

/**
 * The one button.
 *
 * `unstyled` on Mantine's `Button` keeps the polymorphic `component` prop, the
 * `leftSection`/`rightSection` slots and the `loading` overlay, while every
 * colour, height and state comes from Tailwind classes here.
 */
export const Button = Object.assign(forwardRef(ButtonImpl), {
  displayName: 'Button',
});
