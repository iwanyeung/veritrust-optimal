'use client';

import { useState } from 'react';
import { clsx } from 'clsx';

export type ReportType = 'monthly' | 'quarterly' | 'semi-annual' | 'annual';

interface ReportGeneratorProps {
  onGenerate?: (type: ReportType) => void;
  onExport?: (format: 'pdf' | 'excel') => void;
}

export function ReportGenerator({ onGenerate, onExport }: ReportGeneratorProps) {
  const [selectedType, setSelectedType] = useState<ReportType>('monthly');
  const [isGenerating, setIsGenerating] = useState(false);

  const reportTypes = [
    { value: 'monthly', label: 'Monthly Report', icon: 'calendar_month' },
    { value: 'quarterly', label: 'Quarterly Report', icon: 'calendar_view_month' },
    { value: 'semi-annual', label: 'Semi-Annual Report', icon: 'calendar_today' },
    { value: 'annual', label: 'Annual Report', icon: 'event' },
  ] as const;

  const handleGenerate = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsGenerating(false);
    onGenerate?.(selectedType);
  };

  return (
    <div className="flex flex-col gap-4" style={{ width: '100%', minWidth: '0' }}>

      <div className="flex flex-col gap-3" style={{ width: '100%', minWidth: '0' }}>
        <label className="text-sm font-medium text-text-primary" style={{ width: '100%', minWidth: '0' }}>
          Report Type
        </label>
        <div className="grid grid-cols-2 gap-3" style={{ width: '100%', minWidth: '0' }}>
          {reportTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setSelectedType(type.value as ReportType)}
              className={clsx(
                'flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors',
                selectedType === type.value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border-dark bg-card-dark text-text-secondary hover:border-primary/50'
              )}
              style={{ width: '100%', minWidth: '0' }}
            >
              <span className="material-symbols-outlined">{type.icon}</span>
              <span className="text-sm font-medium" style={{ width: '100%', minWidth: '0' }}>
                {type.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="flex flex-col gap-2 p-4 rounded-lg bg-background-dark/50 border border-border-dark"
        style={{ width: '100%', minWidth: '0' }}
      >
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary flex-shrink-0">auto_awesome</span>
          <span className="text-sm font-medium text-text-primary" style={{ width: '100%', minWidth: '0' }}>
            AI Features
          </span>
        </div>
        <ul className="text-xs text-text-secondary space-y-1 ml-8" style={{ width: '100%', minWidth: '0' }}>
          <li>• Automatic data aggregation and analysis</li>
          <li>• Risk trend identification</li>
          <li>• Regulatory compliance status</li>
          <li>• Actionable recommendations</li>
        </ul>
      </div>

      <div className="flex gap-2" style={{ width: '100%', minWidth: '0' }}>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={clsx(
            'flex-1 flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-bold transition-colors',
            isGenerating
              ? 'bg-primary/50 text-text-secondary cursor-not-allowed'
              : 'bg-primary text-background-dark hover:bg-primary/90'
          )}
          style={{ width: '100%', minWidth: '0' }}
        >
          {isGenerating ? (
            <>
              <span className="material-symbols-outlined animate-spin">sync</span>
              <span>Generating...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined">auto_awesome</span>
              <span>Generate Report</span>
            </>
          )}
        </button>
        {onExport && (
          <>
            <button
              onClick={() => onExport('pdf')}
              className="flex items-center justify-center h-10 px-4 rounded-lg border border-border-dark text-text-primary hover:bg-border-dark transition-colors flex-shrink-0"
            >
              <span className="material-symbols-outlined text-lg">picture_as_pdf</span>
            </button>
            <button
              onClick={() => onExport('excel')}
              className="flex items-center justify-center h-10 px-4 rounded-lg border border-border-dark text-text-primary hover:bg-border-dark transition-colors flex-shrink-0"
            >
              <span className="material-symbols-outlined text-lg">table_chart</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

