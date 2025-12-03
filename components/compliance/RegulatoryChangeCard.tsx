'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { CustomSelect, SelectOption } from '@/components/compliance/CustomSelect';
import { clsx } from 'clsx';

export interface RegulatoryChange {
  id: string;
  title: string;
  status: 'pending' | 'acknowledged';
  impactLevel: 'critical' | 'high' | 'medium' | 'low';
  jurisdiction?: string;
  regulatoryBody?: string;
  description?: string;
  aiAnalysis?: {
    impact: string;
    recommendedActions: string[];
  };
  acknowledgedAt?: string;
  acknowledgedBy?: string;
}

interface RegulatoryChangeCardProps {
  changes: RegulatoryChange[];
  onAcknowledge?: (changeId: string) => void;
  onViewAll?: () => void;
  onRunAnalysis?: () => void;
}

const impactLevelConfig = {
  critical: {
    bg: 'bg-status-red/20',
    text: 'text-status-red',
    label: 'Critical',
  },
  high: {
    bg: 'bg-status-orange/20',
    text: 'text-status-orange',
    label: 'High',
  },
  medium: {
    bg: 'bg-yellow-500/20',
    text: 'text-yellow-500',
    label: 'Medium',
  },
  low: {
    bg: 'bg-status-blue/20',
    text: 'text-status-blue',
    label: 'Low',
  },
};

export function RegulatoryChangeCard({
  changes,
  onAcknowledge,
  onViewAll,
  onRunAnalysis,
}: RegulatoryChangeCardProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>('all');

  const filteredChanges = changes.filter((change) => {
    if (selectedFilter !== 'all' && change.impactLevel !== selectedFilter) return false;
    if (selectedJurisdiction !== 'all' && change.jurisdiction !== selectedJurisdiction) return false;
    return true;
  });

  const unreadCount = changes.filter((c) => c.status === 'pending').length;
  const criticalCount = changes.filter((c) => c.impactLevel === 'critical' && c.status === 'pending').length;

  return (
    <Card className="p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="bg-primary/20 rounded-lg p-2 text-primary flex items-center justify-center size-10 flex-shrink-0">
          <span className="material-symbols-outlined">assessment</span>
        </div>
        <h4 className="text-base font-bold text-text-primary">
          Regulatory Change Impact Analysis
        </h4>
      </div>

      <div className="flex flex-col gap-3 mt-2">
        <div className="flex items-center gap-2 border-b border-border-dark pb-4">
          <div className="flex gap-2 items-center flex-wrap">
            {selectedFilter !== 'all' && (
              <button
                className={clsx(
                  'flex h-8 items-center gap-1 rounded-full px-3 text-sm font-medium transition-colors',
                  impactLevelConfig[selectedFilter as keyof typeof impactLevelConfig].bg,
                  impactLevelConfig[selectedFilter as keyof typeof impactLevelConfig].text,
                  'hover:opacity-80'
                )}
                onClick={() => setSelectedFilter('all')}
              >
                <span>{impactLevelConfig[selectedFilter as keyof typeof impactLevelConfig].label}</span>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  close
                </span>
              </button>
            )}
            <CustomSelect
              options={[
                { value: 'all', label: 'All Impact Levels' },
                { value: 'critical', label: 'Critical' },
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
              ]}
              value={selectedFilter}
              onChange={(value) => setSelectedFilter(value)}
              className="h-8 min-w-[140px]"
            />
            <CustomSelect
              options={[
                { value: 'all', label: 'All Jurisdictions' },
                ...Array.from(new Set(changes.map((c) => c.jurisdiction).filter(Boolean))).map(
                  (jur) => ({
                    value: jur!,
                    label: jur!,
                  })
                ),
              ]}
              value={selectedJurisdiction}
              onChange={(value) => setSelectedJurisdiction(value)}
              className="h-8 min-w-[160px]"
            />
          </div>
        </div>

        {filteredChanges.slice(0, 3).map((change) => (
          <div
            key={change.id}
            className={clsx(
              'flex justify-between items-center text-sm p-3 rounded-lg transition-colors',
              change.status === 'pending'
                ? 'bg-background-dark/50'
                : 'bg-transparent'
            )}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <p className="text-text-primary font-medium">{change.title}</p>
                <span
                  className={clsx(
                    'px-2 py-0.5 rounded-full text-xs font-medium',
                    impactLevelConfig[change.impactLevel].bg,
                    impactLevelConfig[change.impactLevel].text
                  )}
                >
                  {impactLevelConfig[change.impactLevel].label}
                </span>
              </div>
              {change.status === 'pending' ? (
                <p className="text-text-secondary text-xs">Awaiting acknowledgement</p>
              ) : (
                <p className="text-text-secondary text-xs flex items-center gap-1">
                  <span className="material-symbols-outlined text-status-success" style={{ fontSize: '12px' }}>
                    check_circle
                  </span>
                  Acknowledged {change.acknowledgedAt}
                </p>
              )}
            </div>
            {change.status === 'pending' && onAcknowledge && (
              <button
                className="flex items-center justify-center gap-x-2 rounded-lg bg-primary/20 px-4 py-2.5 text-primary text-sm font-bold hover:bg-primary/30 transition-colors shadow-sm"
                onClick={() => onAcknowledge(change.id)}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  task_alt
                </span>
                <span>Acknowledge</span>
              </button>
            )}
          </div>
        ))}

        <div className="flex items-center justify-between text-sm pt-2 border-t border-border-dark">
          <span className="text-text-secondary">Unread Alerts</span>
          <span className="flex items-center gap-2 text-yellow-500 font-bold">
            <span className="material-symbols-outlined text-base">error</span>
            {criticalCount} Critical, {unreadCount} Total
          </span>
        </div>
      </div>

      <div className="flex gap-2 mt-auto pt-4">
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="flex-1 flex h-9 items-center justify-center rounded-lg border border-border-dark text-text-primary text-sm font-medium hover:bg-border-dark transition-colors"
          >
            View All Alerts
          </button>
        )}
        {onRunAnalysis && (
          <button
            onClick={onRunAnalysis}
            className="flex-1 flex h-9 items-center justify-center rounded-lg bg-primary text-background-dark text-sm font-bold hover:bg-primary/90 transition-colors"
          >
            Get AI Recommendations
          </button>
        )}
      </div>
    </Card>
  );
}

