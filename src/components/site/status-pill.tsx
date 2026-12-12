import { Badge } from '@/components/shadcn/badge';
import { cn } from '@/lib/utils';

type Variant = 'default' | 'accent' | 'outline' | 'muted' | 'success' | 'warning' | 'destructive';

/**
 * Customer-facing status pill.
 *
 * The label always comes from the DTO (`statusLabel`), which is the reviewed
 * customer wording — the internal operational vocabulary is never used here.
 * The dot means colour is not the sole carrier of meaning.
 */
const VARIANT: Record<string, Variant> = {
  NEW: 'accent',
  CONTACTED: 'outline',
  QUALIFIED: 'success',
  SHARED_WITH_PROVIDER: 'success',
  CONVERTED: 'success',
  LOST: 'destructive',
  CANCELLED: 'muted',
  DUPLICATE: 'warning',
  SPAM: 'muted',
};

export function StatusPill({
  status,
  label,
  className,
}: {
  status: string;
  label: string;
  className?: string;
}) {
  return (
    <Badge variant={VARIANT[status] ?? 'muted'} className={cn('gap-1.5', className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label}
    </Badge>
  );
}
