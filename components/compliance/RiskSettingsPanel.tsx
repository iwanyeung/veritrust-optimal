'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { clsx } from 'clsx';

export interface RiskLevel {
  id: string;
  name: string;
  minScore: number;
  maxScore: number;
  color: string;
}

export interface ScreeningScope {
  regions: string[];
  industries: string[];
  entityTypes: string[];
}

interface RiskSettingsPanelProps {
  riskLevels: RiskLevel[];
  screeningScope: ScreeningScope;
  onRiskLevelChange?: (levels: RiskLevel[]) => void;
  onScreeningScopeChange?: (scope: ScreeningScope) => void;
  ongoingMeasures?: {
    totalTracked: number;
    activeAlerts: number;
    lastUpdate: string;
  };
}

export function RiskSettingsPanel({
  riskLevels,
  screeningScope,
  onRiskLevelChange,
  onScreeningScopeChange,
  ongoingMeasures,
}: RiskSettingsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="bg-primary/20 rounded-lg p-2 text-primary flex items-center justify-center size-10 flex-shrink-0">
          <span className="material-symbols-outlined">show_chart</span>
        </div>
        <h4 className="text-base font-bold text-text-primary">Risk Patterns</h4>
      </div>

      <div className="flex justify-between text-sm">
        <span className="text-text-secondary">Update Status</span>
        <div className="flex items-center gap-2 text-text-primary font-medium">
          <div className="size-2 rounded-full bg-status-success"></div>
          Up-to-date
        </div>
      </div>

      <div className="flex justify-between text-sm">
        <span className="text-text-secondary">Defined Patterns</span>
        <span className="text-text-primary font-medium">{riskLevels.length}</span>
      </div>

      {ongoingMeasures && (
        <div className="flex flex-col gap-2 p-3 rounded-lg bg-background-dark/50 border border-border-dark">
          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">Ongoing Risk Tracking</span>
            <span className="text-text-primary font-medium">{ongoingMeasures.totalTracked} Applicants</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">Active Alerts</span>
            <span className="text-status-warning font-medium">{ongoingMeasures.activeAlerts}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">Last Update</span>
            <span className="text-text-primary font-medium">{ongoingMeasures.lastUpdate}</span>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <span>Customize Risk Settings</span>
        <span
          className={clsx(
            'material-symbols-outlined transition-transform',
            isExpanded && 'rotate-180'
          )}
        >
          expand_more
        </span>
      </button>

      {isExpanded && (
        <div className="flex flex-col gap-4 pt-4 border-t border-border-dark">
          <div>
            <h5 className="text-sm font-medium text-text-primary mb-3">Risk Levels</h5>
            <div className="flex flex-col gap-2">
              {riskLevels.map((level) => (
                <div key={level.id} className="flex items-center gap-3 p-2 rounded-lg bg-background-dark/50">
                  <div className={clsx('w-3 h-3 rounded-full', level.color)}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-text-primary">{level.name}</p>
                    <p className="text-xs text-text-secondary">
                      Score: {level.minScore} - {level.maxScore}
                    </p>
                  </div>
                  <button className="text-text-secondary hover:text-text-primary">
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                      edit
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h5 className="text-sm font-medium text-text-primary mb-3">Screening Scope</h5>
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-text-secondary mb-1 block">Regions</label>
                <div className="flex flex-wrap gap-2">
                  {screeningScope.regions.map((region) => (
                    <span
                      key={region}
                      className="px-2 py-1 rounded-full bg-primary/20 text-primary text-xs"
                    >
                      {region}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-text-secondary mb-1 block">Industries</label>
                <div className="flex flex-wrap gap-2">
                  {screeningScope.industries.map((industry) => (
                    <span
                      key={industry}
                      className="px-2 py-1 rounded-full bg-primary/20 text-primary text-xs"
                    >
                      {industry}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 mt-2">
        <button className="flex-1 flex h-9 items-center justify-center rounded-lg bg-primary/20 text-primary text-sm font-bold hover:bg-primary/30 transition-colors">
          View Details
        </button>
        <button className="flex-1 flex h-9 items-center justify-center rounded-lg border border-border-dark text-text-primary text-sm font-medium hover:bg-border-dark transition-colors">
          Manage
        </button>
      </div>
    </Card>
  );
}

