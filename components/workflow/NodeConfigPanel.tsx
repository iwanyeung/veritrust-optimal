'use client';

import { useState, useEffect } from 'react';
import { WorkflowNode } from '@/types/workflow';

interface NodeConfigPanelProps {
  selectedNode: WorkflowNode | null;
  onConfigChange?: (nodeId: string, config: any) => void;
}

export function NodeConfigPanel({ selectedNode, onConfigChange }: NodeConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'data-sources' | 'escalations'>('settings');
  const [riskThresholds, setRiskThresholds] = useState({
    low: 30,
    medium: 70,
    high: 100,
  });
  const [escalationRules, setEscalationRules] = useState([
    { condition: 'Risk Score > 70', action: 'Assign to Enhanced Due Diligence' },
  ]);

  useEffect(() => {
    if (selectedNode?.data.config) {
      if (selectedNode.data.config.riskThresholds) {
        setRiskThresholds(selectedNode.data.config.riskThresholds);
      }
      if (selectedNode.data.config.escalationRules) {
        setEscalationRules(selectedNode.data.config.escalationRules);
      }
    }
  }, [selectedNode]);

  const handleThresholdChange = (type: 'low' | 'medium' | 'high', value: number) => {
    const newThresholds = { ...riskThresholds, [type]: value };
    setRiskThresholds(newThresholds);
    
    if (selectedNode && onConfigChange) {
      onConfigChange(selectedNode.id, {
        ...selectedNode.data.config,
        riskThresholds: newThresholds,
      });
    }
  };

  const handleEscalationRuleChange = (index: number, field: 'condition' | 'action', value: string) => {
    const newRules = [...escalationRules];
    newRules[index] = { ...newRules[index], [field]: value };
    setEscalationRules(newRules);
    
    if (selectedNode && onConfigChange) {
      onConfigChange(selectedNode.id, {
        ...selectedNode.data.config,
        escalationRules: newRules,
      });
    }
  };

  if (!selectedNode) {
    return (
      <aside className="w-96 bg-card-dark border-l border-border-dark p-4 flex flex-col items-center justify-center">
        <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">
          settings
        </span>
        <p className="text-text-secondary text-center">
          Select a node to configure
        </p>
      </aside>
    );
  }

  return (
    <aside className="w-96 bg-card-dark border-l border-border-dark p-4 flex flex-col">
      <h3 className="text-lg font-bold text-text-primary font-display">
        Configuration: {selectedNode.data.label}
      </h3>

      {/* 标签页 */}
      <div className="flex mt-4 border-b border-border-dark">
        <button
          onClick={() => setActiveTab('settings')}
          className={`
            px-4 py-2 text-sm font-medium font-display transition-colors
            ${activeTab === 'settings'
              ? 'text-text-primary border-b-2 border-primary'
              : 'text-text-secondary border-b-2 border-transparent hover:text-text-primary'
            }
          `}
        >
          Settings
        </button>
        <button
          onClick={() => setActiveTab('data-sources')}
          className={`
            px-4 py-2 text-sm font-medium font-display transition-colors
            ${activeTab === 'data-sources'
              ? 'text-text-primary border-b-2 border-primary'
              : 'text-text-secondary border-b-2 border-transparent hover:text-text-primary'
            }
          `}
        >
          Data Sources
        </button>
        <button
          onClick={() => setActiveTab('escalations')}
          className={`
            px-4 py-2 text-sm font-medium font-display transition-colors
            ${activeTab === 'escalations'
              ? 'text-text-primary border-b-2 border-primary'
              : 'text-text-secondary border-b-2 border-transparent hover:text-text-primary'
            }
          `}
        >
          Escalations
        </button>
      </div>

      {/* 内容区域 */}
      <div className="flex flex-col flex-1 mt-4 space-y-6 overflow-y-auto">
        {activeTab === 'settings' && (
          <div className="p-4 space-y-4 bg-border-dark/30 rounded-lg border border-border-dark">
            <p className="font-semibold text-text-primary font-display">Risk Thresholds</p>
            
            {/* Low Risk */}
            <div>
              <label className="block mb-1 text-xs text-text-secondary" htmlFor="low-risk">
                Low Risk
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary">0</span>
                <input
                  id="low-risk"
                  type="range"
                  min="0"
                  max="100"
                  value={riskThresholds.low}
                  onChange={(e) => handleThresholdChange('low', parseInt(e.target.value))}
                  className="w-full h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-sm font-medium text-text-primary">{riskThresholds.low}</span>
              </div>
            </div>

            {/* Medium Risk */}
            <div>
              <label className="block mb-1 text-xs text-text-secondary" htmlFor="medium-risk">
                Medium Risk
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary">{riskThresholds.low + 1}</span>
                <input
                  id="medium-risk"
                  type="range"
                  min="0"
                  max="100"
                  value={riskThresholds.medium}
                  onChange={(e) => handleThresholdChange('medium', parseInt(e.target.value))}
                  className="w-full h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-sm font-medium text-text-primary">{riskThresholds.medium}</span>
              </div>
            </div>

            {/* High Risk */}
            <div>
              <label className="block mb-1 text-xs text-text-secondary" htmlFor="high-risk">
                High Risk
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary">{riskThresholds.medium + 1}</span>
                <input
                  id="high-risk"
                  type="range"
                  min="0"
                  max="100"
                  value={riskThresholds.high}
                  disabled
                  className="w-full h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-sm font-medium text-text-primary">{riskThresholds.high}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'escalations' && (
          <div className="space-y-4">
            {escalationRules.map((rule, index) => (
              <div key={index} className="p-4 bg-border-dark/30 rounded-lg border border-border-dark">
                <p className="font-semibold text-text-primary font-display mb-3">
                  Escalation Rule: {index === 0 ? 'High Risk' : `Rule ${index + 1}`}
                </p>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 text-xs text-text-secondary bg-border-dark rounded-md font-display">
                    IF
                  </span>
                  <select
                    value={rule.condition}
                    onChange={(e) => handleEscalationRuleChange(index, 'condition', e.target.value)}
                    className="flex-1 w-full px-2 py-1 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-primary focus:border-primary"
                  >
                    <option>Risk Score &gt; 70</option>
                    <option>Jurisdiction is High-Risk</option>
                    <option>Document Verification Failed</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-1 text-xs text-text-secondary bg-border-dark rounded-md font-display">
                    THEN
                  </span>
                  <select
                    value={rule.action}
                    onChange={(e) => handleEscalationRuleChange(index, 'action', e.target.value)}
                    className="flex-1 w-full px-2 py-1 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-primary focus:border-primary"
                  >
                    <option>Assign to Enhanced Due Diligence</option>
                    <option>Flag for Manual Review</option>
                    <option>Reject Application</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'data-sources' && (
          <div className="p-4 bg-border-dark/30 rounded-lg border border-border-dark">
            <p className="font-semibold text-text-primary font-display mb-3">Data Sources</p>
            <p className="text-sm text-text-secondary">
              Configure data sources for this node.
            </p>
          </div>
        )}
      </div>

      {/* 应用按钮 */}
      <div className="pt-4 mt-auto border-t border-border-dark">
        <button className="w-full flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary/20 text-primary text-sm font-bold leading-normal tracking-[0.015em] hover:bg-primary/30 transition-colors font-display border border-primary/30">
          <span className="truncate">Apply Configuration</span>
        </button>
      </div>
    </aside>
  );
}

