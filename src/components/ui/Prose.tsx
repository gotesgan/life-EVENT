import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface ProseProps {
  children: ReactNode;
  /** `body` for editorial pages; `secondary` for a denser panel. */
  size?: 'body' | 'secondary';
  /** Widens the measure for a short panel that is not long-form copy. */
  measure?: 'prose' | 'wide';
  as?: 'div' | 'section' | 'article';
  className?: string;
}

/**
 * Long-form copy.
 *
 * It styles its *children* rather than offering a variant per element: a page
 * writes plain `<p>`, `<ul>`, `<strong>` and `<a>`, and the measure, the leading,
 * the list rhythm and the link treatment come from here. That keeps the
 * semantics (a real list is still a list) while the visual language stays in one
 * file. Prose never sets a heading size — headings belong to the page outline.
 */
export function Prose({
  children,
  size = 'body',
  measure = 'prose',
  as: Tag = 'div',
  className,
}: ProseProps) {
  return (
    <Tag
      className={cn(
        'flex flex-col gap-3 leading-relaxed text-muted-foreground',
        size === 'body' ? 'text-sm' : 'text-xs',
        measure === 'prose' ? 'max-w-[68ch]' : 'max-w-none',
        '[&_p]:m-0',
        '[&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-5',
        '[&_ol]:m-0 [&_ol]:list-decimal [&_ol]:pl-5',
        '[&_li]:mt-1 [&_li]:pl-0.5',
        '[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4',
        '[&_strong]:font-medium [&_strong]:text-foreground',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
