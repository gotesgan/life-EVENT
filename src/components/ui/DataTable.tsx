import type { CSSProperties, Key, ReactNode } from 'react';

import { Skeleton } from '@/components/shadcn/skeleton';
import { cn } from '@/lib/utils';

export interface DataTableColumn<Row> {
  /** Stable identity for the column; must be unique within `columns`. */
  key: string;
  header: ReactNode;
  /** Number (px) or any CSS width. Numbers also feed the scroll `minWidth`. */
  width?: number | string;
  align?: 'start' | 'center' | 'end';
  render: (row: Row) => ReactNode;
}

export interface DataTableProps<Row> {
  columns: ReadonlyArray<DataTableColumn<Row>>;
  rows: ReadonlyArray<Row>;
  getRowKey: (row: Row, index: number) => Key;
  /**
   * Rendered inside a full-width cell, so the column headers stay visible.
   * Pass an `EmptyState` for an actionable empty result.
   */
  emptyState?: ReactNode;
  isLoading?: boolean;
  /** Visible table caption, also the accessible description of the table. */
  caption?: string;
  /** Skeleton row count while `isLoading`. Defaults to 6. */
  skeletonRowCount?: number;
  /** Overrides the computed `min-width` of the scroll container. */
  minWidth?: number | string;
  stickyHeader?: boolean;
  className?: string;
}

const ALIGN: Record<'start' | 'center' | 'end', string> = {
  start: 'text-left',
  center: 'text-center',
  end: 'text-right',
};

function cellStyle(width?: number | string): CSSProperties | undefined {
  return width === undefined
    ? undefined
    : { width: typeof width === 'number' ? `${width}px` : width };
}

/**
 * Generic admin table.
 *
 * A thin, typed composition of native table elements — no sorting or filtering
 * state, which stays with the page. It works in both Server and Client
 * Components because `render(row)` is a plain function prop and nothing here is
 * a compound component.
 *
 * Three states, all handled here so no page re-implements them:
 *  - `isLoading` → skeleton rows shaped like the real columns;
 *  - no rows → `emptyState` inside the table body, headers intact;
 *  - rows → normal rendering.
 *
 * `th` always carries `scope="col"`, and the table scrolls inside its own box,
 * so a wide admin table can never push the page sideways.
 */
export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  emptyState,
  isLoading = false,
  caption,
  skeletonRowCount = 6,
  minWidth,
  stickyHeader = false,
  className,
}: DataTableProps<Row>) {
  const showSkeleton = isLoading;
  const showEmpty = !showSkeleton && rows.length === 0;

  const computedMinWidth =
    minWidth ??
    columns.reduce(
      (total, column) => total + (typeof column.width === 'number' ? column.width : 160),
      0,
    );

  return (
    <div className={cn('w-full overflow-x-auto border border-border bg-card', className)}>
      <table
        className="w-full table-fixed border-collapse text-sm"
        style={{
          minWidth:
            typeof computedMinWidth === 'number' ? `${computedMinWidth}px` : computedMinWidth,
        }}
      >
        {caption ? (
          <caption className="caption-bottom border-t border-border px-4 py-3 text-left text-xs text-muted-foreground">
            {caption}
          </caption>
        ) : null}

        <thead className={cn('bg-muted/50', stickyHeader && 'sticky top-0 z-10')}>
          <tr className="border-b border-border">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-3 font-mono text-[10px] font-medium tracking-[0.1em] text-subtle uppercase whitespace-nowrap',
                  ALIGN[column.align ?? 'start'],
                )}
                style={cellStyle(column.width)}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {showSkeleton
            ? Array.from({ length: skeletonRowCount }, (_, rowIndex) => (
                <tr key={rowIndex} className="border-b border-border">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn('px-4 py-3', ALIGN[column.align ?? 'start'])}
                    >
                      <Skeleton className="h-3.5 w-[72%]" />
                    </td>
                  ))}
                </tr>
              ))
            : null}

          {showEmpty ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center">
                {emptyState ?? (
                  <p className="text-sm text-muted-foreground">Nothing to show yet.</p>
                )}
              </td>
            </tr>
          ) : null}

          {!showSkeleton && !showEmpty
            ? rows.map((row, index) => (
                <tr
                  key={getRowKey(row, index)}
                  className="border-b border-border transition-colors last:border-0 hover:bg-muted/40"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn('px-4 py-3 align-middle', ALIGN[column.align ?? 'start'])}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            : null}
        </tbody>
      </table>
    </div>
  );
}
