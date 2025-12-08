'use client';

import { useState, useEffect, useRef } from 'react';
import { WorkflowNode, NodeType } from '@/types/workflow';
import { CustomSelect, SelectOption } from '@/components/compliance/CustomSelect';
import { clsx } from 'clsx';

interface NodeConfigPanelProps {
  selectedNode: WorkflowNode | null;
  onConfigChange?: (nodeId: string, config: any) => void;
}

// MultiSelect component for multiple selection
interface MultiSelectProps {
  options: SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
}

function MultiSelect({ options, value, onChange, placeholder = 'Select options', className }: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popupPosition, setPopupPosition] = useState<{
    top: number | undefined;
    bottom: number | undefined;
    left: number | undefined;
    right: number | undefined;
    width?: number;
  }>({ 
    top: 0, 
    bottom: undefined,
    left: 0, 
    right: undefined,
    width: undefined
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      requestAnimationFrame(() => {
        calculatePosition();
      });
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const calculatePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const minPopupWidth = Math.max(rect.width, 200);
      const maxOptionWidth = Math.max(
        ...options.map(opt => opt.label.length * 8 + 60),
        minPopupWidth
      );
      const popupWidth = Math.min(maxOptionWidth, 400);
      const popupHeight = Math.min(options.length * 40 + 8, 240);
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const spaceOnRight = viewportWidth - rect.right;
      const spaceOnLeft = rect.left;
      const spaceOnBottom = viewportHeight - rect.bottom;
      const spaceOnTop = rect.top;
      
      const horizontalPosition = spaceOnRight < popupWidth && spaceOnLeft > spaceOnRight
        ? { left: undefined, right: viewportWidth - rect.right }
        : { left: rect.left, right: undefined };
      
      const verticalPosition = spaceOnBottom < popupHeight && spaceOnTop > spaceOnBottom
        ? { top: undefined, bottom: viewportHeight - rect.top }
        : { top: rect.bottom + 4, bottom: undefined };
      
      setPopupPosition({
        ...horizontalPosition,
        ...verticalPosition,
        width: popupWidth,
      });
    }
  };

  const handleToggle = (optionValue: string) => {
    const isSelected = value.includes(optionValue);
    const newValue = isSelected
      ? value.filter(v => v !== optionValue)
      : [...value, optionValue];
    onChange(newValue);
  };

  const selectedLabels = options
    .filter(opt => value.includes(opt.value))
    .map(opt => opt.label)
    .join(', ');

  return (
    <div ref={selectRef} className={clsx('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) {
            requestAnimationFrame(() => {
              calculatePosition();
            });
          }
        }}
        className={clsx(
          'flex items-center justify-between gap-3 w-full px-3 py-2 rounded-md',
          'bg-card-dark border border-border-dark',
          'text-text-primary text-sm',
          'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50',
          'transition-colors duration-200',
          'hover:border-primary/50',
          isOpen && 'border-primary/50 ring-2 ring-primary/50'
        )}
      >
        <span className={clsx('flex-1 text-left', !selectedLabels && 'text-text-secondary')}>
          {selectedLabels || placeholder}
        </span>
        <span
          className={clsx(
            'material-symbols-outlined text-text-secondary text-base transition-transform duration-200 flex-shrink-0',
            isOpen && 'rotate-180'
          )}
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div 
            className="fixed z-50 rounded-lg bg-card-dark border border-border-dark shadow-2xl shadow-black/50 overflow-hidden"
            style={{
              width: popupPosition.width ? `${popupPosition.width}px` : `${buttonRef.current?.offsetWidth || 200}px`,
              minWidth: '200px',
              ...(popupPosition.top !== undefined 
                ? { top: `${popupPosition.top}px` }
                : { bottom: `${popupPosition.bottom}px` }
              ),
              ...(popupPosition.left !== undefined 
                ? { left: `${popupPosition.left}px` }
                : { right: `${popupPosition.right}px` }
              ),
            }}
          >
            <div className="max-h-60 overflow-y-auto custom-scrollbar">
              {options.map((option) => {
                const isSelected = value.includes(option.value);

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleToggle(option.value)}
                    className={clsx(
                      'w-full px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150',
                      'flex items-center gap-2',
                      isSelected
                        ? 'bg-primary/20 text-primary'
                        : 'text-text-primary hover:bg-background-dark/50',
                      'first:rounded-t-lg last:rounded-b-lg'
                    )}
                  >
                    <span className={clsx(
                      'w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0',
                      isSelected
                        ? 'bg-primary border-primary'
                        : 'border-border-dark'
                    )}>
                      {isSelected && (
                        <span className="material-symbols-outlined text-background-dark text-xs">
                          check
                        </span>
                      )}
                    </span>
                    <span className="flex-1" style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function NodeConfigPanel({ selectedNode, onConfigChange }: NodeConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'data-sources' | 'escalations'>('settings');
  const [config, setConfig] = useState<any>({});

  useEffect(() => {
    if (selectedNode?.data.config) {
      setConfig(selectedNode.data.config);
    } else {
      setConfig({});
    }
  }, [selectedNode]);

  const updateConfig = (updates: any) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    if (selectedNode && onConfigChange) {
      onConfigChange(selectedNode.id, newConfig);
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

  const nodeType = selectedNode.data.type;
  const hasDataSources = true; // Most nodes have data sources
  const hasEscalations = nodeType !== NodeType.WEBHOOK && nodeType !== NodeType.TRUSTNET_ENROLLMENT;

  // Render settings based on node type
  const renderSettings = () => {
    switch (nodeType) {
      case NodeType.JURISDICTION_SELECTION:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Supported Jurisdictions</label>
              <MultiSelect
                options={[
                  { value: 'US', label: 'United States' },
                  { value: 'UK', label: 'United Kingdom' },
                  { value: 'SG', label: 'Singapore' },
                  { value: 'HK', label: 'Hong Kong' },
                  { value: 'CH', label: 'Switzerland' },
                  { value: 'DE', label: 'Germany' },
                  { value: 'FR', label: 'France' },
                  { value: 'JP', label: 'Japan' },
                ]}
                value={config.supportedJurisdictions || []}
                onChange={(selected) => updateConfig({ supportedJurisdictions: selected })}
                placeholder="Select jurisdictions"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Default Jurisdiction</label>
              <CustomSelect
                options={[
                  { value: '', label: 'Auto-detect' },
                  { value: 'US', label: 'United States' },
                  { value: 'UK', label: 'United Kingdom' },
                  { value: 'SG', label: 'Singapore' },
                  { value: 'HK', label: 'Hong Kong' },
                ]}
                value={config.defaultJurisdiction || ''}
                onChange={(value) => updateConfig({ defaultJurisdiction: value })}
                placeholder="Select default jurisdiction"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="auto-detect"
                checked={config.autoDetect || false}
                onChange={(e) => updateConfig({ autoDetect: e.target.checked })}
                className="w-4 h-4 accent-primary"
              />
              <label htmlFor="auto-detect" className="text-sm text-text-primary font-display">
                Enable auto-detection
              </label>
            </div>
          </div>
        );

      case NodeType.DOCUMENT_COLLECTION:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Required Documents</label>
              <div className="space-y-2">
                {['Certificate of Incorporation', 'Articles of Association', 'ID Proof', 'Address Proof', 'Bank Statement'].map((doc) => (
                  <div key={doc} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`doc-${doc}`}
                      checked={(config.requiredDocuments || []).includes(doc)}
                      onChange={(e) => {
                        const docs = config.requiredDocuments || [];
                        const newDocs = e.target.checked
                          ? [...docs, doc]
                          : docs.filter((d: string) => d !== doc);
                        updateConfig({ requiredDocuments: newDocs });
                      }}
                      className="w-4 h-4 accent-primary"
                    />
                    <label htmlFor={`doc-${doc}`} className="text-sm text-text-primary font-display">
                      {doc}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Max File Size (MB)</label>
              <input
                type="number"
                value={config.maxFileSize || 10}
                onChange={(e) => updateConfig({ maxFileSize: parseInt(e.target.value) })}
                className="w-full px-3 py-2 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors hover:border-primary/50"
                min="1"
                max="100"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Allowed Formats</label>
              <div className="flex flex-wrap gap-2">
                {['PDF', 'JPG', 'PNG', 'DOCX'].map((format) => (
                  <div key={format} className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      id={`format-${format}`}
                      checked={(config.allowedFormats || ['PDF']).includes(format)}
                      onChange={(e) => {
                        const formats = config.allowedFormats || [];
                        const newFormats = e.target.checked
                          ? [...formats, format]
                          : formats.filter((f: string) => f !== format);
                        updateConfig({ allowedFormats: newFormats });
                      }}
                      className="w-4 h-4 accent-primary"
                    />
                    <label htmlFor={`format-${format}`} className="text-xs text-text-secondary">
                      {format}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case NodeType.UBO_IDENTIFICATION:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">API Provider</label>
              <CustomSelect
                options={[
                  { value: 'default', label: 'Default UBO Service' },
                  { value: 'dow-jones', label: 'Dow Jones' },
                  { value: 'refinitiv', label: 'Refinitiv' },
                  { value: 'custom', label: 'Custom API' },
                ]}
                value={config.apiProvider || 'default'}
                onChange={(value) => updateConfig({ apiProvider: value })}
                placeholder="Select API provider"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Identification Threshold (%)</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary">0%</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={config.identificationThreshold || 25}
                  onChange={(e) => updateConfig({ identificationThreshold: parseInt(e.target.value) })}
                  className="flex-1 h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-sm font-medium text-text-primary">{config.identificationThreshold || 25}%</span>
              </div>
              <p className="mt-1 text-xs text-text-secondary">Minimum ownership percentage to identify as UBO</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="auto-verify"
                checked={config.autoVerify || false}
                onChange={(e) => updateConfig({ autoVerify: e.target.checked })}
                className="w-4 h-4 accent-primary"
              />
              <label htmlFor="auto-verify" className="text-sm text-text-primary font-display">
                Auto-verify UBO information
              </label>
            </div>
          </div>
        );

      case NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Confirmation Level</label>
              <CustomSelect
                options={[
                  { value: 'basic', label: 'Basic Verification' },
                  { value: 'standard', label: 'Standard Verification' },
                  { value: 'enhanced', label: 'Enhanced Verification' },
                ]}
                value={config.confirmationLevel || 'standard'}
                onChange={(value) => updateConfig({ confirmationLevel: value })}
                placeholder="Select confirmation level"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Auto-Confirm Threshold (%)</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary">0%</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={config.autoConfirmThreshold || 100}
                  onChange={(e) => updateConfig({ autoConfirmThreshold: parseInt(e.target.value) })}
                  className="flex-1 h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-sm font-medium text-text-primary">{config.autoConfirmThreshold || 100}%</span>
              </div>
              <p className="mt-1 text-xs text-text-secondary">Auto-confirm if verification score exceeds this threshold</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="require-manual-review"
                checked={config.requireManualReview || false}
                onChange={(e) => updateConfig({ requireManualReview: e.target.checked })}
                className="w-4 h-4 accent-primary"
              />
              <label htmlFor="require-manual-review" className="text-sm text-text-primary font-display">
                Require manual review for complex structures
              </label>
            </div>
          </div>
        );

      case NodeType.BUSINESS_PROFILE_ANALYSIS:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">AI Model</label>
              <CustomSelect
                options={[
                  { value: 'standard', label: 'Standard Analysis' },
                  { value: 'advanced', label: 'Advanced Analysis' },
                  { value: 'deep', label: 'Deep Learning Model' },
                ]}
                value={config.aiModel || 'standard'}
                onChange={(value) => updateConfig({ aiModel: value })}
                placeholder="Select AI model"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Analysis Depth</label>
              <CustomSelect
                options={[
                  { value: 'basic', label: 'Basic' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'comprehensive', label: 'Comprehensive' },
                ]}
                value={config.analysisDepth || 'medium'}
                onChange={(value) => updateConfig({ analysisDepth: value })}
                placeholder="Select analysis depth"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Confidence Threshold (%)</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary">0%</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={config.confidenceThreshold || 80}
                  onChange={(e) => updateConfig({ confidenceThreshold: parseInt(e.target.value) })}
                  className="flex-1 h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <span className="text-sm font-medium text-text-primary">{config.confidenceThreshold || 80}%</span>
              </div>
            </div>
          </div>
        );

      case NodeType.AI_RISK_SCORING:
        return (
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-text-primary font-display mb-3">Risk Thresholds</p>
              <div>
                <label className="block mb-1 text-xs text-text-secondary">Low Risk</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary">0</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={config.riskThresholds?.low || 30}
                    onChange={(e) => updateConfig({
                      riskThresholds: {
                        ...config.riskThresholds,
                        low: parseInt(e.target.value),
                        medium: config.riskThresholds?.medium || 70,
                        high: config.riskThresholds?.high || 100,
                      }
                    })}
                    className="w-full h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="text-sm font-medium text-text-primary">{config.riskThresholds?.low || 30}</span>
                </div>
              </div>
              <div className="mt-3">
                <label className="block mb-1 text-xs text-text-secondary">Medium Risk</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary">{(config.riskThresholds?.low || 30) + 1}</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={config.riskThresholds?.medium || 70}
                    onChange={(e) => updateConfig({
                      riskThresholds: {
                        ...config.riskThresholds,
                        low: config.riskThresholds?.low || 30,
                        medium: parseInt(e.target.value),
                        high: config.riskThresholds?.high || 100,
                      }
                    })}
                    className="w-full h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="text-sm font-medium text-text-primary">{config.riskThresholds?.medium || 70}</span>
                </div>
              </div>
              <div className="mt-3">
                <label className="block mb-1 text-xs text-text-secondary">High Risk</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-secondary">{(config.riskThresholds?.medium || 70) + 1}</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={config.riskThresholds?.high || 100}
                    disabled
                    className="w-full h-2 bg-border-dark rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="text-sm font-medium text-text-primary">{config.riskThresholds?.high || 100}</span>
                </div>
              </div>
            </div>
          </div>
        );

      case NodeType.DUE_DILIGENCE_QUESTIONNAIRE:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Questionnaire Template</label>
              <CustomSelect
                options={[
                  { value: 'standard', label: 'Standard DDQ' },
                  { value: 'enhanced', label: 'Enhanced DDQ' },
                  { value: 'custom', label: 'Custom Template' },
                ]}
                value={config.questionnaireTemplate || 'standard'}
                onChange={(value) => updateConfig({ questionnaireTemplate: value })}
                placeholder="Select questionnaire template"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Auto-Send</label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto-send"
                  checked={config.autoSend || false}
                  onChange={(e) => updateConfig({ autoSend: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                <label htmlFor="auto-send" className="text-sm text-text-primary font-display">
                  Automatically send questionnaire
                </label>
              </div>
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Response Deadline (days)</label>
              <input
                type="number"
                value={config.responseDeadline || 7}
                onChange={(e) => updateConfig({ responseDeadline: parseInt(e.target.value) })}
                className="w-full px-3 py-2 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors hover:border-primary/50"
                min="1"
                max="30"
              />
            </div>
          </div>
        );

      case NodeType.MANUAL_REVIEW:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Review Priority</label>
              <CustomSelect
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'high', label: 'High' },
                  { value: 'urgent', label: 'Urgent' },
                ]}
                value={config.reviewPriority || 'normal'}
                onChange={(value) => updateConfig({ reviewPriority: value })}
                placeholder="Select review priority"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Review Timeout (hours)</label>
              <input
                type="number"
                value={config.reviewTimeout || 24}
                onChange={(e) => updateConfig({ reviewTimeout: parseInt(e.target.value) })}
                className="w-full px-3 py-2 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors hover:border-primary/50"
                min="1"
                max="168"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Assign To</label>
              <CustomSelect
                options={[
                  { value: 'any', label: 'Any Available Officer' },
                  { value: 'senior', label: 'Senior Officer Only' },
                  { value: 'team', label: 'Specific Team' },
                ]}
                value={config.assignTo || 'any'}
                onChange={(value) => updateConfig({ assignTo: value })}
                placeholder="Select assignee"
              />
            </div>
          </div>
        );

      case NodeType.ENHANCED_DUE_DILIGENCE:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">EDD Trigger Conditions</label>
              <div className="space-y-2">
                {['High Risk Score', 'Sanctions Match', 'PEP Status', 'Adverse Media'].map((condition) => (
                  <div key={condition} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`edd-${condition}`}
                      checked={(config.triggerConditions || ['High Risk Score']).includes(condition)}
                      onChange={(e) => {
                        const conditions = config.triggerConditions || [];
                        const newConditions = e.target.checked
                          ? [...conditions, condition]
                          : conditions.filter((c: string) => c !== condition);
                        updateConfig({ triggerConditions: newConditions });
                      }}
                      className="w-4 h-4 accent-primary"
                    />
                    <label htmlFor={`edd-${condition}`} className="text-sm text-text-primary font-display">
                      {condition}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Investigation Depth</label>
              <CustomSelect
                options={[
                  { value: 'standard', label: 'Standard EDD' },
                  { value: 'comprehensive', label: 'Comprehensive EDD' },
                  { value: 'forensic', label: 'Forensic Investigation' },
                ]}
                value={config.investigationDepth || 'standard'}
                onChange={(value) => updateConfig({ investigationDepth: value })}
                placeholder="Select investigation depth"
              />
            </div>
          </div>
        );

      case NodeType.CONTRACT_GENERATION:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Contract Template</label>
              <CustomSelect
                options={[
                  { value: 'standard', label: 'Standard Agreement' },
                  { value: 'msa', label: 'Master Service Agreement' },
                  { value: 'nda', label: 'Non-Disclosure Agreement' },
                  { value: 'custom', label: 'Custom Template' },
                ]}
                value={config.contractTemplate || 'standard'}
                onChange={(value) => updateConfig({ contractTemplate: value })}
                placeholder="Select contract template"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Auto-Generate</label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto-generate"
                  checked={config.autoGenerate || false}
                  onChange={(e) => updateConfig({ autoGenerate: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                <label htmlFor="auto-generate" className="text-sm text-text-primary font-display">
                  Automatically generate contract
                </label>
              </div>
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Require Review</label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="require-review"
                  checked={config.requireReview !== false}
                  onChange={(e) => updateConfig({ requireReview: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                <label htmlFor="require-review" className="text-sm text-text-primary font-display">
                  Require legal review before sending
                </label>
              </div>
            </div>
          </div>
        );

      case NodeType.E_SIGNATURE:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Signature Method</label>
              <CustomSelect
                options={[
                  { value: 'electronic', label: 'Electronic Signature' },
                  { value: 'digital', label: 'Digital Signature' },
                  { value: 'biometric', label: 'Biometric Signature' },
                ]}
                value={config.signatureMethod || 'electronic'}
                onChange={(value) => updateConfig({ signatureMethod: value })}
                placeholder="Select signature method"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Signature Order</label>
              <CustomSelect
                options={[
                  { value: 'sequential', label: 'Sequential (one after another)' },
                  { value: 'parallel', label: 'Parallel (all at once)' },
                ]}
                value={config.signatureOrder || 'sequential'}
                onChange={(value) => updateConfig({ signatureOrder: value })}
                placeholder="Select signature order"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Reminder Settings</label>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="send-reminders"
                    checked={config.sendReminders !== false}
                    onChange={(e) => updateConfig({ sendReminders: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                  />
                  <label htmlFor="send-reminders" className="text-sm text-text-primary font-display">
                    Send reminder notifications
                  </label>
                </div>
                <div className="ml-6">
                  <label className="block mb-1 text-xs text-text-secondary">Reminder Frequency (days)</label>
                  <input
                    type="number"
                    value={config.reminderFrequency || 3}
                    onChange={(e) => updateConfig({ reminderFrequency: parseInt(e.target.value) })}
                    className="w-full px-2 py-1 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    min="1"
                    max="7"
                    disabled={config.sendReminders === false}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case NodeType.TRUSTNET_ENROLLMENT:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Enrollment Level</label>
              <CustomSelect
                options={[
                  { value: 'basic', label: 'Basic Enrollment' },
                  { value: 'standard', label: 'Standard Enrollment' },
                  { value: 'premium', label: 'Premium Enrollment' },
                ]}
                value={config.enrollmentLevel || 'standard'}
                onChange={(value) => updateConfig({ enrollmentLevel: value })}
                placeholder="Select enrollment level"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Data Sharing Settings</label>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="share-kyc"
                    checked={config.shareKYC !== false}
                    onChange={(e) => updateConfig({ shareKYC: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                  />
                  <label htmlFor="share-kyc" className="text-sm text-text-primary font-display">
                    Share KYC data
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="share-compliance"
                    checked={config.shareCompliance || false}
                    onChange={(e) => updateConfig({ shareCompliance: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                  />
                  <label htmlFor="share-compliance" className="text-sm text-text-primary font-display">
                    Share compliance status
                  </label>
                </div>
              </div>
            </div>
          </div>
        );

      case NodeType.WEBHOOK:
        return (
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Webhook URL</label>
              <input
                type="url"
                value={config.webhookUrl || ''}
                onChange={(e) => updateConfig({ webhookUrl: e.target.value })}
                placeholder="https://example.com/webhook"
                className="w-full px-3 py-2 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors hover:border-primary/50 placeholder:text-text-secondary"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">HTTP Method</label>
              <CustomSelect
                options={[
                  { value: 'POST', label: 'POST' },
                  { value: 'PUT', label: 'PUT' },
                  { value: 'PATCH', label: 'PATCH' },
                ]}
                value={config.httpMethod || 'POST'}
                onChange={(value) => updateConfig({ httpMethod: value })}
                placeholder="Select HTTP method"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Authentication</label>
              <CustomSelect
                options={[
                  { value: 'none', label: 'None' },
                  { value: 'bearer', label: 'Bearer Token' },
                  { value: 'basic', label: 'Basic Auth' },
                  { value: 'api-key', label: 'API Key' },
                ]}
                value={config.authentication || 'none'}
                onChange={(value) => updateConfig({ authentication: value })}
                placeholder="Select authentication method"
              />
            </div>
            <div>
              <label className="block mb-2 text-sm text-text-primary font-display">Retry Attempts</label>
              <input
                type="number"
                value={config.retryAttempts || 3}
                onChange={(e) => updateConfig({ retryAttempts: parseInt(e.target.value) })}
                className="w-full px-3 py-2 text-sm text-text-primary bg-card-dark border border-border-dark rounded-md focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors hover:border-primary/50"
                min="0"
                max="10"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="p-4 bg-border-dark/30 rounded-lg border border-border-dark">
            <p className="text-sm text-text-secondary">
              No specific settings available for this node type.
            </p>
          </div>
        );
    }
  };

  // Render data sources based on node type
  const renderDataSources = () => {
    const dataSources = config.dataSources || [];
    const commonSources: Record<string, string[]> = {
      [NodeType.JURISDICTION_SELECTION]: ['Jurisdiction Database', 'Compliance Requirements DB'],
      [NodeType.DOCUMENT_COLLECTION]: ['Document Storage', 'OCR Service', 'File Validation Service'],
      [NodeType.UBO_IDENTIFICATION]: ['UBO Database API', 'Company Registry API', 'Corporate Database'],
      [NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION]: ['Ownership Database', 'Verification Service', 'Corporate Registry'],
      [NodeType.BUSINESS_PROFILE_ANALYSIS]: ['Business Database', 'News/Media Sources', 'Social Media APIs'],
      [NodeType.AI_RISK_SCORING]: ['Risk Database', 'Historical Data', 'ML Model Service'],
      [NodeType.DUE_DILIGENCE_QUESTIONNAIRE]: ['Questionnaire Template Library', 'Response Database'],
      [NodeType.MANUAL_REVIEW]: ['Reviewer Database', 'Review History', 'Case Management System'],
      [NodeType.ENHANCED_DUE_DILIGENCE]: ['EDD Database', 'External Investigation Services', 'Sanctions Lists'],
      [NodeType.CONTRACT_GENERATION]: ['Contract Template Library', 'Legal Terms Database'],
      [NodeType.E_SIGNATURE]: ['Signature Service API', 'Signature History', 'Authentication Service'],
      [NodeType.TRUSTNET_ENROLLMENT]: ['TrustNet Network', 'Enrollment Database'],
      [NodeType.WEBHOOK]: ['External System', 'Event Log'],
    };

    const availableSources = commonSources[nodeType] || [];

    return (
      <div className="space-y-4">
        <div>
          <label className="block mb-2 text-sm text-text-primary font-display">Available Data Sources</label>
          <div className="space-y-2">
            {availableSources.map((source) => (
              <div key={source} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`source-${source}`}
                  checked={dataSources.includes(source)}
                  onChange={(e) => {
                    const newSources = e.target.checked
                      ? [...dataSources, source]
                      : dataSources.filter((s: string) => s !== source);
                    updateConfig({ dataSources: newSources });
                  }}
                  className="w-4 h-4 accent-primary"
                />
                <label htmlFor={`source-${source}`} className="text-sm text-text-primary font-display">
                  {source}
                </label>
              </div>
            ))}
          </div>
        </div>
        {availableSources.length === 0 && (
          <p className="text-sm text-text-secondary">No data sources available for this node type.</p>
        )}
      </div>
    );
  };

  // Render escalations based on node type
  const renderEscalations = () => {
    const escalationRules = config.escalationRules || [];
    
    const getDefaultConditions = () => {
      switch (nodeType) {
        case NodeType.JURISDICTION_SELECTION:
          return ['Jurisdiction Not Supported', 'Auto-detection Failed'];
        case NodeType.DOCUMENT_COLLECTION:
          return ['Document Missing', 'Document Format Invalid', 'File Size Exceeded'];
        case NodeType.UBO_IDENTIFICATION:
          return ['UBO Not Identified', 'API Error', 'Verification Failed'];
        case NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION:
          return ['Structure Unclear', 'Verification Failed', 'Confirmation Threshold Not Met'];
        case NodeType.BUSINESS_PROFILE_ANALYSIS:
          return ['Low Confidence Score', 'Analysis Failed', 'Insufficient Data'];
        case NodeType.AI_RISK_SCORING:
          return ['Risk Score > 70', 'High Risk Detected', 'Sanctions Match'];
        case NodeType.DUE_DILIGENCE_QUESTIONNAIRE:
          return ['Questionnaire Not Completed', 'Response Deadline Exceeded', 'Incomplete Answers'];
        case NodeType.MANUAL_REVIEW:
          return ['Review Timeout', 'Requires Second Review', 'Complex Case'];
        case NodeType.ENHANCED_DUE_DILIGENCE:
          return ['EDD Failed', 'Investigation Incomplete', 'High Risk Confirmed'];
        case NodeType.CONTRACT_GENERATION:
          return ['Generation Failed', 'Template Error', 'Requires Manual Review'];
        case NodeType.E_SIGNATURE:
          return ['Signature Timeout', 'Signature Rejected', 'Authentication Failed'];
        default:
          return ['Error Occurred', 'Process Failed'];
      }
    };

    const getDefaultActions = () => {
      switch (nodeType) {
        case NodeType.AI_RISK_SCORING:
          return ['Assign to Enhanced Due Diligence', 'Flag for Manual Review', 'Reject Application'];
        default:
          return ['Flag for Manual Review', 'Retry Process', 'Escalate to Supervisor', 'Reject Application'];
      }
    };

    const addEscalationRule = () => {
      const newRule = {
        condition: getDefaultConditions()[0] || 'Error Occurred',
        action: getDefaultActions()[0] || 'Flag for Manual Review',
      };
      updateConfig({ escalationRules: [...escalationRules, newRule] });
    };

    const updateEscalationRule = (index: number, field: 'condition' | 'action', value: string) => {
      const newRules = [...escalationRules];
      newRules[index] = { ...newRules[index], [field]: value };
      updateConfig({ escalationRules: newRules });
    };

    const removeEscalationRule = (index: number) => {
      const newRules = escalationRules.filter((_: any, i: number) => i !== index);
      updateConfig({ escalationRules: newRules });
    };

    return (
      <div className="space-y-4">
        {escalationRules.map((rule: any, index: number) => (
          <div key={index} className="p-4 bg-border-dark/30 rounded-lg border border-border-dark">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-text-primary font-display">
                Escalation Rule {index + 1}
              </p>
              <button
                onClick={() => removeEscalationRule(index)}
                className="text-text-secondary hover:text-primary transition-colors"
                title="Remove rule"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-1 text-xs text-text-secondary bg-border-dark rounded-md font-display">
                IF
              </span>
              <div className="flex-1">
                <CustomSelect
                  options={getDefaultConditions().map((condition) => ({
                    value: condition,
                    label: condition,
                  }))}
                  value={rule.condition}
                  onChange={(value) => updateEscalationRule(index, 'condition', value)}
                  placeholder="Select condition"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 text-xs text-text-secondary bg-border-dark rounded-md font-display">
                THEN
              </span>
              <div className="flex-1">
                <CustomSelect
                  options={getDefaultActions().map((action) => ({
                    value: action,
                    label: action,
                  }))}
                  value={rule.action}
                  onChange={(value) => updateEscalationRule(index, 'action', value)}
                  placeholder="Select action"
                />
              </div>
            </div>
          </div>
        ))}
        <button
          onClick={addEscalationRule}
          className="w-full px-4 py-2 text-sm text-primary bg-primary/10 border border-primary/30 rounded-md hover:bg-primary/20 transition-colors font-display"
        >
          + Add Escalation Rule
        </button>
        {escalationRules.length === 0 && (
          <p className="text-sm text-text-secondary text-center py-4">
            No escalation rules configured. Click "Add Escalation Rule" to create one.
          </p>
        )}
      </div>
    );
  };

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
        {hasDataSources && (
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
        )}
        {hasEscalations && (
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
        )}
      </div>

      {/* 内容区域 */}
      <div className="flex flex-col flex-1 mt-4 space-y-6 overflow-y-auto">
        {activeTab === 'settings' && (
          <div className="p-4 space-y-4 bg-border-dark/30 rounded-lg border border-border-dark">
            {renderSettings()}
          </div>
        )}

        {activeTab === 'data-sources' && hasDataSources && (
          <div className="p-4 bg-border-dark/30 rounded-lg border border-border-dark">
            {renderDataSources()}
          </div>
        )}

        {activeTab === 'escalations' && hasEscalations && (
          <div className="space-y-4">
            {renderEscalations()}
          </div>
        )}
      </div>

      {/* 应用按钮 */}
      <div className="pt-4 mt-auto border-t border-border-dark">
        <button
          onClick={() => {
            if (selectedNode && onConfigChange) {
              onConfigChange(selectedNode.id, config);
            }
          }}
          className="w-full flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary/20 text-primary text-sm font-bold leading-normal tracking-[0.015em] hover:bg-primary/30 transition-colors font-display border border-primary/30"
        >
          <span className="truncate">Apply Configuration</span>
        </button>
      </div>
    </aside>
  );
}
