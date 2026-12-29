import type { ReactNode } from 'react';

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** The first column names the row; others can align to the end, such as amounts. */
  end?: boolean;
}

/**
 * A table on wide screens. On phones each row becomes a card with the headers beside the values,
 * so nothing scrolls sideways; the roles keep it a table for screen readers.
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  actions,
  busy,
}: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  actions?: (row: T) => ReactNode;
  busy?: boolean;
}) {
  const cell = 'max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-4 md:p-4';
  return (
    <table
      role="table"
      aria-busy={busy}
      className={`card w-full overflow-hidden text-start text-sm transition-opacity max-md:block md:border-separate md:border-spacing-0 ${busy ? 'opacity-60' : ''}`}
    >
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="max-md:sr-only">
        <tr role="row">
          {columns.map((column) => (
            <th
              key={column.header}
              role="columnheader"
              scope="col"
              className={`border-b border-line px-4 py-3 text-xs font-semibold text-muted ${column.end ? 'text-end' : 'text-start'}`}
            >
              {column.header}
            </th>
          ))}
          {actions && <td className="border-b border-line" />}
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-md:block max-md:divide-y max-md:divide-line">
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            role="row"
            className="max-md:block max-md:space-y-2 max-md:p-4 md:[&:not(:last-child)>*]:border-b md:[&>*]:border-line"
          >
            {columns.map((column, i) => (
              <td
                key={column.header}
                role="cell"
                className={`align-middle ${i === 0 ? 'max-md:block md:p-4' : cell} ${column.end ? 'md:text-end' : ''}`}
              >
                {i > 0 && (
                  <span aria-hidden className="shrink-0 text-xs text-muted md:hidden">
                    {column.header}
                  </span>
                )}
                <div className="min-w-0 max-md:not-first:text-end">{column.cell(row)}</div>
              </td>
            ))}
            {actions && (
              <td role="cell" className="max-md:block md:p-4 md:text-end">
                <div className="flex flex-wrap gap-2 md:justify-end">{actions(row)}</div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
