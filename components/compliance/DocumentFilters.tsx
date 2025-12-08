'use client';

import { DocumentFilters as Filters, DocumentType, DocumentStatus, DocumentCategory } from '@/lib/types/document';
import { useState } from 'react';
import { DatePicker } from './DatePicker';

interface DocumentFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  availableProjects?: string[];
}

export function DocumentFilters({ filters, onFiltersChange, availableProjects = [] }: DocumentFiltersProps) {
  const [searchQuery, setSearchQuery] = useState(filters.searchQuery);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onFiltersChange({ ...filters, searchQuery: value });
  };

  const documentTypes: DocumentType[] = ['contract', 'report', 'policy', 'certificate', 'questionnaire', 'license', 'other'];
  const statuses: DocumentStatus[] = ['draft', 'in-review', 'approved', 'archived'];

  return (
    <aside className="flex h-full w-full flex-col border-r border-border-dark p-6 overflow-y-auto bg-background-dark">
      <div className="mb-6">
        <h1 className="text-2xl font-bold leading-tight text-text-primary">Filters</h1>
        <p className="text-sm text-text-secondary">Refine your search</p>
      </div>

      {/* 搜索框 */}
      <div className="mb-6">
        <label className="flex h-12 w-full flex-col">
          <div className="flex h-full w-full flex-1 items-stretch rounded-lg border border-border-dark focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none transition-colors">
            <div className="flex items-center justify-center rounded-l-lg bg-card-dark pl-4 text-text-secondary">
              <span className="material-symbols-outlined text-xl">search</span>
            </div>
            <input
              className="form-input h-full w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg border-0 bg-card-dark px-4 text-sm font-normal leading-normal text-text-primary placeholder:text-text-secondary focus:outline-0 focus:ring-0"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
        </label>
      </div>

      <div className="flex flex-col gap-6 overflow-y-auto">
        {/* 文档类型 */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-text-primary">Document Type</h3>
          <div className="flex flex-col gap-2">
            {documentTypes.map((type) => (
              <label key={type} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={filters.type === type}
                  onChange={(e) => {
                    onFiltersChange({
                      ...filters,
                      type: e.target.checked ? type : undefined,
                    });
                  }}
                  className="h-4 w-4 rounded border border-border-dark bg-card-dark accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background-dark cursor-pointer transition-all hover:border-primary/50 checked:bg-primary checked:border-primary"
                  style={{ accentColor: '#00FF85' }}
                />
                <span className="text-sm text-text-primary capitalize">{type}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 状态 */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-text-primary">Status</h3>
          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => {
              const isActive = filters.status === status;
              return (
                <span
                  key={status}
                  onClick={() => {
                    onFiltersChange({
                      ...filters,
                      status: isActive ? undefined : status,
                    });
                  }}
                  className={`
                    cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors
                    ${
                      isActive
                        ? 'bg-primary/20 text-primary'
                        : 'bg-card-dark border border-border-dark text-text-primary hover:bg-primary/10'
                    }
                  `}
                >
                  {status === 'in-review' ? 'In Review' : status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              );
            })}
          </div>
        </div>

        {/* 项目 */}
        {availableProjects.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold text-text-primary">Project</h3>
            <div className="flex flex-col gap-2">
              {availableProjects.map((project) => (
                <label key={project} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={filters.project === project}
                    onChange={(e) => {
                      onFiltersChange({
                        ...filters,
                        project: e.target.checked ? project : undefined,
                      });
                    }}
                    className="h-4 w-4 rounded border border-border-dark bg-card-dark accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background-dark cursor-pointer transition-all hover:border-primary/50 checked:bg-primary checked:border-primary"
                    style={{ accentColor: '#00FF85' }}
                  />
                  <span className="text-sm text-text-primary">{project}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* 日期范围 */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-text-primary">Date Range</h3>
          <DatePicker
            value={filters.dateRange?.start || ''}
            onChange={(value) => {
              onFiltersChange({
                ...filters,
                dateRange: value
                  ? {
                      start: value,
                      end: filters.dateRange?.end || '',
                    }
                  : undefined,
              });
            }}
            placeholder="Select start date"
          />
        </div>
      </div>
    </aside>
  );
}

