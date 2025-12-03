'use client';

import { useState, useEffect } from 'react';
import { RegulatoryChange } from './RegulatoryChangeCard';
import { clsx } from 'clsx';

interface AIAnalysisModalProps {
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

export function AIAnalysisModal({
  isOpen,
  onClose,
  changes,
  onAcknowledge,
}: AIAnalysisModalProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analyzedChanges, setAnalyzedChanges] = useState<RegulatoryChange[]>([]);

  useEffect(() => {
    if (isOpen) {
      // 重置状态
      setIsAnalyzing(true);
      setAnalysisProgress(0);
      setAnalyzedChanges([]);

      // 模拟 AI 分析过程
      const pendingChanges = changes.filter((c) => c.status === 'pending');
      let currentIndex = 0;

      const analyzeNext = () => {
        if (currentIndex < pendingChanges.length) {
          const change = pendingChanges[currentIndex];
          // 模拟分析延迟
          setTimeout(() => {
            // 为每个 change 生成 AI 分析结果
            const analyzedChange: RegulatoryChange = {
              ...change,
              aiAnalysis: change.aiAnalysis || {
                impact: generateImpactAnalysis(change),
                recommendedActions: generateRecommendedActions(change),
              },
            };
            setAnalyzedChanges((prev) => [...prev, analyzedChange]);
            setAnalysisProgress(((currentIndex + 1) / pendingChanges.length) * 100);
            currentIndex++;
            analyzeNext();
          }, 800); // 每个分析 800ms
        } else {
          setIsAnalyzing(false);
        }
      };

      analyzeNext();
    }
  }, [isOpen, changes]);

  const generateImpactAnalysis = (change: RegulatoryChange): string => {
    const impactTemplates: Record<string, string[]> = {
      critical: [
        'High impact on compliance operations requiring immediate action',
        'Significant regulatory changes that affect core business processes',
        'Major impact on operational procedures and risk management',
      ],
      high: [
        'Substantial impact on business operations and compliance framework',
        'Important regulatory updates affecting multiple business areas',
        'Considerable changes to existing compliance requirements',
      ],
      medium: [
        'Moderate impact on specific business functions',
        'Updates to compliance procedures in certain areas',
        'Noticeable changes requiring procedural adjustments',
      ],
      low: [
        'Minimal impact with minor procedural updates needed',
        'Low-priority changes with limited business impact',
        'Minor adjustments to existing compliance practices',
      ],
    };

    const templates = impactTemplates[change.impactLevel] || impactTemplates.medium;
    return templates[Math.floor(Math.random() * templates.length)];
  };

  const generateRecommendedActions = (change: RegulatoryChange): string[] => {
    const actionTemplates: Record<string, string[][]> = {
      critical: [
        [
          'Conduct immediate compliance review',
          'Update all affected policies and procedures',
          'Notify all relevant stakeholders',
          'Implement enhanced monitoring measures',
        ],
        [
          'Review and update compliance framework',
          'Train staff on new requirements immediately',
          'Establish new compliance checkpoints',
          'Document all changes and maintain audit trail',
        ],
      ],
      high: [
        [
          'Review compliance procedures within 30 days',
          'Update relevant documentation',
          'Schedule staff training sessions',
          'Assess impact on current operations',
        ],
        [
          'Evaluate current compliance posture',
          'Update internal policies as needed',
          'Communicate changes to affected teams',
          'Monitor implementation progress',
        ],
      ],
      medium: [
        [
          'Review applicable procedures',
          'Update documentation if necessary',
          'Inform relevant staff members',
        ],
        [
          'Assess impact on current processes',
          'Make necessary procedural adjustments',
          'Update compliance records',
        ],
      ],
      low: [
        ['Review updated requirements', 'Update records as needed'],
        ['Note changes in compliance log', 'Inform relevant personnel'],
      ],
    };

    const templates = actionTemplates[change.impactLevel] || actionTemplates.medium;
    return templates[Math.floor(Math.random() * templates.length)];
  };

  if (!isOpen) return null;

  const pendingChanges = changes.filter((c) => c.status === 'pending');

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
              <span className="material-symbols-outlined">psychology</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-primary">AI Impact Analysis</h3>
              <p className="text-sm text-text-secondary mt-0.5">
                Analyzing {pendingChanges.length} pending regulatory changes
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

        {/* Analysis Progress */}
        {isAnalyzing && (
          <div className="p-6 border-b border-border-dark flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-background-dark rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${analysisProgress}%` }}
                />
              </div>
              <span className="text-sm text-text-secondary font-medium min-w-[60px] text-right">
                {Math.round(analysisProgress)}%
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-2">
              AI is analyzing regulatory changes and generating recommendations...
            </p>
          </div>
        )}

        {/* Analysis Results */}
        <div className="flex-1 overflow-y-auto p-6" style={{ minWidth: '0' }}>
          <div className="flex flex-col gap-4">
            {isAnalyzing && analyzedChanges.length === 0 && (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center size-16 rounded-full bg-primary/20 mb-4">
                  <span className="material-symbols-outlined text-primary text-3xl animate-pulse">
                    psychology
                  </span>
                </div>
                <p className="text-text-secondary">Starting AI analysis...</p>
              </div>
            )}

            {analyzedChanges.map((change) => (
              <div
                key={change.id}
                className="p-4 rounded-lg bg-background-dark/50 border border-border-dark"
                style={{ minWidth: '0', width: '100%' }}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-1" style={{ minWidth: '0' }}>
                    <div className="flex items-center gap-2 flex-wrap mb-2">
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
                  </div>
                  {onAcknowledge && (
                    <button
                      className="flex items-center justify-center gap-x-2 rounded-lg bg-primary/20 px-4 py-2.5 text-primary text-sm font-bold hover:bg-primary/30 transition-colors flex-shrink-0 shadow-sm"
                      onClick={() => onAcknowledge(change.id)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                        task_alt
                      </span>
                      <span>Acknowledge</span>
                    </button>
                  )}
                </div>

                {change.aiAnalysis && (
                  <div className="mt-3 space-y-3">
                    <div className="p-3 rounded-lg bg-background-dark/30 border border-border-dark">
                      <p className="text-xs text-text-secondary mb-1.5">
                        <span className="font-medium text-text-primary">Impact Analysis:</span>
                      </p>
                      <p className="text-xs text-text-primary">{change.aiAnalysis.impact}</p>
                    </div>

                    {change.aiAnalysis.recommendedActions &&
                      change.aiAnalysis.recommendedActions.length > 0 && (
                        <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                          <p className="text-xs font-medium text-primary mb-2">Recommended Actions:</p>
                          <ul className="space-y-1.5">
                            {change.aiAnalysis.recommendedActions.map((action, idx) => (
                              <li key={idx} className="flex items-center gap-2 text-xs text-text-primary">
                                <span className="material-symbols-outlined text-primary text-base flex-shrink-0">
                                  arrow_forward
                                </span>
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                )}
              </div>
            ))}

            {!isAnalyzing && analyzedChanges.length === 0 && pendingChanges.length > 0 && (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-text-secondary text-4xl mb-3 block">
                  info
                </span>
                <p className="text-text-secondary">No pending changes to analyze</p>
              </div>
            )}

            {!isAnalyzing && analyzedChanges.length > 0 && (
              <div className="mt-4 p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-primary">check_circle</span>
                  <p className="text-sm font-medium text-primary">Analysis Complete</p>
                </div>
                <p className="text-xs text-text-secondary">
                  AI has analyzed {analyzedChanges.length} regulatory change{analyzedChanges.length !== 1 ? 's' : ''} and
                  provided impact assessments with recommended actions.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

