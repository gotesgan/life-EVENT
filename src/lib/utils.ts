import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge conditional class names, letting later Tailwind utilities win.
 *
 * `clsx` handles the conditionals; `tailwind-merge` resolves conflicts so a
 * component's default `px-4` can be overridden by a caller's `px-6` without
 * relying on stylesheet order.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
