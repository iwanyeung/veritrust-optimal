'use client';

import { ReactNode } from 'react';
import { clsx } from 'clsx';

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
  sortable?: boolean;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (item: T) => void;
  selectable?: boolean;
  selectedRows?: Set<string>;
  onSelectRow?: (id: string, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  getRowId: (item: T) => string;
  emptyMessage?: string;
}

export function DataTable<T>({
  data,
  columns,
  onRowClick,
  selectable = false,
  selectedRows = new Set(),
  onSelectRow,
  onSelectAll,
  getRowId,
  emptyMessage = 'No data available',
}: DataTableProps<T>) {
  const allSelected = data.length > 0 && data.every((item) => selectedRows.has(getRowId(item)));
  const someSelected = data.some((item) => selectedRows.has(getRowId(item)));

  const handleSelectAll = (checked: boolean) => {
    if (onSelectAll) {
      onSelectAll(checked);
    } else if (onSelectRow) {
      data.forEach((item) => {
        onSelectRow(getRowId(item), checked);
      });
    }
  };

  return (
    <div className="rounded-lg bg-card-dark border border-border-dark overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-card-dark border-b border-border-dark">
            <tr>
              {selectable && (
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    className="size-5 cursor-pointer rounded border-white/20 bg-white/5 text-primary focus:ring-primary focus:ring-offset-background-dark"
                    checked={allSelected}
                    ref={(input) => {
                      if (input) input.indeterminate = someSelected && !allSelected;
                    }}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-4 text-left text-sm font-semibold text-text-primary"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-dark">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-6 py-12 text-center text-text-secondary"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item) => {
                const rowId = getRowId(item);
                const isSelected = selectedRows.has(rowId);
                return (
                  <tr
                    key={rowId}
                    className={clsx(
                      'hover:bg-primary/5 transition-colors',
                      onRowClick && 'cursor-pointer',
                      isSelected && 'bg-primary/10'
                    )}
                    onClick={() => onRowClick?.(item)}
                  >
                    {selectable && (
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="size-5 cursor-pointer rounded border-white/20 bg-white/5 text-primary focus:ring-primary focus:ring-offset-background-dark"
                          checked={isSelected}
                          onChange={(e) => onSelectRow?.(rowId, e.target.checked)}
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td key={column.key} className="px-6 py-4 text-sm text-text-primary">
                        {column.render ? column.render(item) : (item as any)[column.key]}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

