'use client';

import { ReactNode, useState, useMemo } from 'react';
import { clsx } from 'clsx';

export type SortDirection = 'asc' | 'desc' | null;

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
  sortable?: boolean;
  sortKey?: string; // Key to sort by (defaults to column.key)
  sortFn?: (a: T, b: T) => number; // Custom sort function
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
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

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

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      // Cycle through: asc -> desc -> null
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortDirection(null);
        setSortColumn(null);
      }
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!sortColumn || !sortDirection) {
      return data;
    }

    const column = columns.find((col) => col.key === sortColumn);
    if (!column || !column.sortable) {
      return data;
    }

    const sorted = [...data];
    sorted.sort((a, b) => {
      let comparison = 0;

      if (column.sortFn) {
        comparison = column.sortFn(a, b);
      } else {
        const sortKey = column.sortKey || column.key;
        const aValue = (a as any)[sortKey];
        const bValue = (b as any)[sortKey];

        if (aValue === bValue) {
          comparison = 0;
        } else if (aValue == null) {
          comparison = 1;
        } else if (bValue == null) {
          comparison = -1;
        } else if (typeof aValue === 'string' && typeof bValue === 'string') {
          comparison = aValue.localeCompare(bValue);
        } else if (typeof aValue === 'number' && typeof bValue === 'number') {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [data, sortColumn, sortDirection, columns]);

  return (
    <div className="w-full overflow-hidden rounded-lg border border-white/10 bg-container-dark">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-background-dark">
              {selectable && (
                <th className="p-4 w-12">
                  <input
                    type="checkbox"
                    className="h-5 w-5 rounded border-border-dark bg-card-dark text-primary checked:bg-primary checked:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background-dark cursor-pointer accent-primary transition-all hover:border-primary/50"
                    style={{ accentColor: '#00FF85' }}
                    checked={allSelected}
                    ref={(input) => {
                      if (input) input.indeterminate = someSelected && !allSelected;
                    }}
                    onChange={(e) => {
                      handleSelectAll(e.target.checked);
                      e.target.blur();
                    }}
                  />
                </th>
              )}
              {columns.map((column) => {
                const isSorted = sortColumn === column.key;
                const isAsc = isSorted && sortDirection === 'asc';
                const isDesc = isSorted && sortDirection === 'desc';

                return (
                  <th
                    key={column.key}
                    className={clsx(
                      'px-4 py-3 text-left text-text-primary text-xs font-medium uppercase tracking-wider',
                      column.sortable && 'cursor-pointer hover:text-text-primary transition-colors select-none group'
                    )}
                    onClick={() => column.sortable && handleSort(column.key)}
                  >
                    <div className="flex items-center gap-2">
                      <span>{column.label}</span>
                      {column.sortable && (
                        <div className="flex flex-col items-center justify-center">
                          {isSorted ? (
                            <span className="material-symbols-outlined text-base text-primary">
                              {isAsc ? 'arrow_upward' : 'arrow_downward'}
                            </span>
                          ) : (
                            <span className="material-symbols-outlined text-xs text-text-secondary/40 group-hover:text-text-secondary/60 transition-colors">
                              swap_vert
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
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
              sortedData.map((item) => {
                const rowId = getRowId(item);
                const isSelected = selectedRows.has(rowId);
                return (
                  <tr
                    key={rowId}
                    className={clsx(
                      'hover:bg-background-dark cursor-pointer transition-colors',
                      onRowClick && 'cursor-pointer',
                      isSelected && 'bg-primary/5 border border-primary'
                    )}
                    onClick={() => onRowClick?.(item)}
                  >
                    {selectable && (
                      <td className="p-4" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className={clsx(
                            'h-5 w-5 rounded border-border-dark bg-card-dark text-primary checked:bg-primary checked:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background-dark cursor-pointer accent-primary transition-all hover:border-primary/50',
                            isSelected && 'checked'
                          )}
                          style={{ accentColor: '#00FF85' }}
                          checked={isSelected}
                          onChange={(e) => {
                            onSelectRow?.(rowId, e.target.checked);
                            e.target.blur();
                          }}
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td key={column.key} className="px-4 py-3 text-text-primary text-sm font-normal">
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

