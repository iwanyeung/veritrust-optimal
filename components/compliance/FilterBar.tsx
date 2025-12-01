'use client';

import { useState } from 'react';
import { clsx } from 'clsx';

export interface Filter {
  id: string;
  label: string;
  value: string;
}

export interface FilterBarProps {
  filters: Filter[];
  onRemoveFilter: (id: string) => void;
  onClearAll: () => void;
  onSaveFilters?: () => void;
}

export function FilterBar({ filters, onRemoveFilter, onClearAll, onSaveFilters }: FilterBarProps) {
  const [isHovered, setIsHovered] = useState<string | null>(null);

  if (filters.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
      <div className="flex flex-wrap items-center gap-3">
        {filters.map((filter) => (
          <div
            key={filter.id}
            className="group flex cursor-pointer items-center gap-2 rounded-lg border border-primary bg-primary/20 py-1.5 pl-3 pr-2 text-primary transition-colors hover:bg-primary/30"
            onMouseEnter={() => setIsHovered(filter.id)}
            onMouseLeave={() => setIsHovered(null)}
            onClick={() => onRemoveFilter(filter.id)}
          >
            <span className="text-sm font-medium">{filter.label}: {filter.value}</span>
            <span
              className={clsx(
                'material-symbols-outlined text-lg transition-transform',
                isHovered === filter.id && 'rotate-90'
              )}
            >
              close
            </span>
          </div>
        ))}
        {onSaveFilters && (
          <button
            className="flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
            onClick={onSaveFilters}
          >
            <span className="material-symbols-outlined text-lg">bookmark_add</span>
            <span>Save Filters</span>
          </button>
        )}
      </div>
      <button
        className="flex h-9 items-center justify-center gap-2 rounded-lg bg-white/10 px-3 text-sm font-medium text-text-secondary transition-colors hover:bg-white/20"
        onClick={onClearAll}
      >
        <span>Clear All Filters</span>
      </button>
    </div>
  );
}

