'use client';

import { ReactNode } from 'react';
import { Card } from '@/components/shared/Card';
import { clsx } from 'clsx';

export interface DatabaseModule {
  id: string;
  name: string;
  icon: string;
  status: 'up-to-date' | 'pending' | 'stale';
  lastSync?: string;
  totalRecords?: string;
  description?: string;
  customContent?: ReactNode;
  onViewDetails?: () => void;
  onManage?: () => void;
}

interface DatabaseModuleCardProps {
  module: DatabaseModule;
}

const statusConfig = {
  'up-to-date': {
    dot: 'bg-status-green',
    text: 'text-status-green',
    icon: 'check_circle',
    label: 'Up-to-date',
  },
  pending: {
    dot: 'bg-status-orange',
    text: 'text-status-orange',
    icon: 'schedule',
    label: 'Pending',
  },
  stale: {
    dot: 'bg-status-red',
    text: 'text-status-red',
    icon: 'error',
    label: 'Stale Data',
  },
};

export function DatabaseModuleCard({ module }: DatabaseModuleCardProps) {
  const status = statusConfig[module.status];

  return (
    <Card className="p-6 flex flex-col gap-4 h-full">
      <div className="flex items-center gap-3">
        <div className="bg-primary/20 rounded-lg p-2 text-primary flex items-center justify-center size-10 flex-shrink-0">
          <span className="material-symbols-outlined">{module.icon}</span>
        </div>
        <h4 className="text-base font-bold text-text-primary">{module.name}</h4>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {module.customContent}

        {module.status && (
          <div className="flex justify-between items-center text-sm">
            <span className="text-text-secondary">Update Status</span>
            <div className="flex items-center gap-1.5">
              <span className={clsx('material-symbols-outlined text-base', status.text)}>
                {status.icon}
              </span>
              <span className={clsx('font-medium', status.text)}>{status.label}</span>
            </div>
          </div>
        )}

        {module.totalRecords && (
          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">Total Records</span>
            <span className="text-text-primary font-medium">{module.totalRecords}</span>
          </div>
        )}

        {/* Only show Last Sync if customContent doesn't already display it */}
        {module.lastSync && !module.customContent && (
          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">Last Sync</span>
            <span className="text-text-primary font-medium">{module.lastSync}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-auto pt-4 border-t border-border-dark">
        {module.onViewDetails && (
          <button
            onClick={module.onViewDetails}
            className="flex-1 flex h-9 items-center justify-center rounded-lg bg-primary/20 text-primary text-sm font-bold hover:bg-primary/30 transition-colors"
          >
            View Details
          </button>
        )}
        {module.onManage && (
          <button
            onClick={module.onManage}
            className="flex-1 flex h-9 items-center justify-center rounded-lg border border-border-dark text-text-primary text-sm font-medium hover:bg-border-dark transition-colors"
          >
            Manage
          </button>
        )}
      </div>
    </Card>
  );
}

