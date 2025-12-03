'use client';

import { useState } from 'react';
import { RegulatoryChange } from './RegulatoryChangeCard';
import { CustomSelect } from './CustomSelect';
import { clsx } from 'clsx';

interface AllAlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  changes: RegulatoryChange[];
  onAcknowledge?: (changeId: string) => void;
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

export function AllAlertsModal({
  isOpen,
  onClose,
  changes,
  onAcknowledge,
}: AllAlertsModalProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  if (!isOpen) return null;

  const filteredChanges = changes.filter((change) => {
    if (selectedFilter !== 'all' && change.impactLevel !== selectedFilter) return false;
    if (selectedJurisdiction !== 'all' && change.jurisdiction !== selectedJurisdiction) return false;
    if (selectedStatus !== 'all' && change.status !== selectedStatus) return false;
    return true;
  });

  const unreadCount = changes.filter((c) => c.status === 'pending').length;
  const criticalCount = changes.filter((c) => c.impactLevel === 'critical' && c.status === 'pending').length;

  const jurisdictions = Array.from(new Set(changes.map((c) => c.jurisdiction).filter(Boolean)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="rounded-xl bg-card-dark border border-border-dark shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
        style={{
          width: '100%',
          maxWidth: '1024px',
          minWidth: '0',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-dark flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 rounded-lg p-2 text-primary flex items-center justify-center size-10 flex-shrink-0">
              <span className="material-symbols-outlined">assessment</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-primary">All Regulatory Change Alerts</h3>
              <p className="text-sm text-text-secondary mt-0.5">
                {criticalCount} Critical, {unreadCount} Total Pending
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary transition-colors p-2 rounded-lg hover:bg-background-dark/50"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-border-dark flex-shrink-0">
          <div className="flex flex-wrap items-center gap-3">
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
              className="h-9 min-w-[140px]"
            />
            <CustomSelect
              options={[
                { value: 'all', label: 'All Jurisdictions' },
                ...jurisdictions.map((jur) => ({
                  value: jur!,
                  label: jur!,
                })),
              ]}
              value={selectedJurisdiction}
              onChange={(value) => setSelectedJurisdiction(value)}
              className="h-9 min-w-[160px]"
            />
            <CustomSelect
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'pending', label: 'Pending' },
                { value: 'acknowledged', label: 'Acknowledged' },
              ]}
              value={selectedStatus}
              onChange={(value) => setSelectedStatus(value)}
              className="h-9 min-w-[140px]"
            />
            <div className="flex-1"></div>
            <div className="text-sm text-text-secondary">
              Showing {filteredChanges.length} of {changes.length} alerts
            </div>
          </div>
        </div>

        {/* Alerts List */}
        <div className="flex-1 overflow-y-auto p-6" style={{ minWidth: '0' }}>
          <div className="flex flex-col gap-3">
            {filteredChanges.length === 0 ? (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-text-secondary text-4xl mb-3 block">
                  search_off
                </span>
                <p className="text-text-secondary">No alerts match the selected filters</p>
              </div>
            ) : (
              filteredChanges.map((change) => (
                <div
                  key={change.id}
                  className={clsx(
                    'flex justify-between items-start gap-4 p-4 rounded-lg transition-colors',
                    change.status === 'pending'
                      ? 'bg-background-dark/50 border border-border-dark'
                      : 'bg-transparent border border-transparent'
                  )}
                  style={{ minWidth: '0', width: '100%' }}
                >
                  <div className="flex-1 flex flex-col gap-2" style={{ minWidth: '0' }}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-text-primary font-medium" style={{ minWidth: '0' }}>
                        {change.title}
                      </h4>
                      <span
                        className={clsx(
                          'px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0',
                          impactLevelConfig[change.impactLevel].bg,
                          impactLevelConfig[change.impactLevel].text
                        )}
                      >
                        {impactLevelConfig[change.impactLevel].label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-text-secondary flex-wrap">
                      {change.regulatoryBody && (
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-base">business</span>
                          {change.regulatoryBody}
                        </span>
                      )}
                      {change.jurisdiction && (
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-base">public</span>
                          {change.jurisdiction}
                        </span>
                      )}
                    </div>
                    {change.status === 'pending' ? (
                      <p className="text-text-secondary text-xs">Awaiting acknowledgement</p>
                    ) : (
                      <p className="text-text-secondary text-xs flex items-center gap-1">
                        <span className="material-symbols-outlined text-status-green" style={{ fontSize: '12px' }}>
                          check_circle
                        </span>
                        Acknowledged {change.acknowledgedAt}
                        {change.acknowledgedBy && ` by ${change.acknowledgedBy}`}
                      </p>
                    )}
                  </div>
                  {change.status === 'pending' && onAcknowledge && (
                    <button
                      className="flex items-center justify-center gap-2 rounded-lg bg-primary/20 border border-primary/30 px-4 py-2.5 text-primary text-sm font-bold hover:bg-primary/30 hover:border-primary/50 transition-all duration-200 flex-shrink-0 shadow-sm hover:shadow-md"
                      onClick={() => onAcknowledge(change.id)}
                    >
                      <span className="material-symbols-outlined text-lg">
                        task_alt
                      </span>
                      <span>Acknowledge</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

