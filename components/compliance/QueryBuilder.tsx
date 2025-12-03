'use client';

import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { CustomSelect, SelectOption } from '@/components/compliance/CustomSelect';

export interface QueryCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
  logic?: 'AND' | 'OR';
}

interface QueryBuilderProps {
  onRunQuery?: (conditions: QueryCondition[]) => void;
  onSaveQuery?: (name: string, conditions: QueryCondition[]) => void;
  onApplyToMain?: (conditions: QueryCondition[]) => void;
  queryResultCount?: number; // 查询结果数量（用于预览）
  onQueryResult?: (count: number) => void; // 查询结果回调
  initialConditions?: QueryCondition[]; // 初始查询条件（用于加载已保存的查询）
}

export function QueryBuilder({
  onRunQuery,
  onSaveQuery,
  onApplyToMain,
  queryResultCount,
  onQueryResult,
  initialConditions,
}: QueryBuilderProps) {
  const [conditions, setConditions] = useState<QueryCondition[]>(
    initialConditions || [
      {
        id: '1',
        field: 'Jurisdiction',
        operator: 'Equals',
        value: '',
        logic: 'AND',
      },
    ]
  );
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveQueryName, setSaveQueryName] = useState('');

  // 当 initialConditions 变化时更新条件
  useEffect(() => {
    if (initialConditions) {
      setConditions(initialConditions);
    }
  }, [initialConditions]);

  const addCondition = () => {
    setConditions([
      ...conditions,
      {
        id: Date.now().toString(),
        field: 'Jurisdiction',
        operator: 'Equals',
        value: '',
        logic: 'AND',
      },
    ]);
  };

  const removeCondition = (id: string) => {
    setConditions(conditions.filter((c) => c.id !== id));
  };

  const updateCondition = (id: string, updates: Partial<QueryCondition>) => {
    setConditions(
      conditions.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const handleRunQuery = () => {
    onRunQuery?.(conditions);
    // 通知父组件查询结果（这里需要父组件计算后通过 props 传入）
  };

  const handleSaveQuery = () => {
    setShowSaveModal(true);
  };

  const confirmSaveQuery = () => {
    if (saveQueryName.trim()) {
      onSaveQuery?.(saveQueryName.trim(), conditions);
      setShowSaveModal(false);
      setSaveQueryName('');
    }
  };

  const handleApplyToMain = () => {
    onApplyToMain?.(conditions);
  };

  return (
    <div className="space-y-6" style={{ width: '100%', minWidth: '0' }}>

      <div className="flex flex-col gap-4" style={{ width: '100%', minWidth: '0' }}>
        {conditions.map((condition, index) => (
          <div
            key={condition.id}
            className="flex items-start gap-4"
            style={{ width: '100%', minWidth: '0' }}
          >
            <div
              className="flex-1 flex items-center gap-2 p-3 bg-card-dark rounded-lg border border-border-dark"
              style={{ width: '100%', minWidth: '0' }}
            >
              <span className="material-symbols-outlined text-primary flex-shrink-0">drag_indicator</span>
              <CustomSelect
                options={[
                  { value: 'Jurisdiction', label: 'Jurisdiction' },
                  { value: 'Risk Level', label: 'Risk Level' },
                  { value: 'Status', label: 'Status' },
                  { value: 'Data Source', label: 'Data Source' },
                  { value: 'Last Updated', label: 'Last Updated' },
                ]}
                value={condition.field}
                onChange={(value) => updateCondition(condition.id, { field: value })}
                className="flex-1"
              />
              <CustomSelect
                options={[
                  { value: 'Equals', label: 'Equals' },
                  { value: 'Contains', label: 'Contains' },
                  { value: 'Greater Than', label: 'Greater Than' },
                  { value: 'Less Than', label: 'Less Than' },
                  { value: 'Is Not', label: 'Is Not' },
                ]}
                value={condition.operator}
                onChange={(value) => updateCondition(condition.id, { operator: value })}
                className="flex-1"
              />
              <input
                className="form-input flex-1 bg-background-dark border-none rounded text-text-primary focus:ring-primary/50 text-sm px-3 py-2"
                style={{ width: '100%', minWidth: '0' }}
                placeholder="Enter value..."
                type="text"
                value={condition.value}
                onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
              />
              <button
                className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
                onClick={() => removeCondition(condition.id)}
              >
                <span className="material-symbols-outlined">delete</span>
              </button>
            </div>
            {index < conditions.length - 1 && (
              <CustomSelect
                options={[
                  { value: 'AND', label: 'AND' },
                  { value: 'OR', label: 'OR' },
                ]}
                value={condition.logic || 'AND'}
                onChange={(value) =>
                  updateCondition(condition.id, { logic: value as 'AND' | 'OR' })
                }
                className="flex-shrink-0"
                style={{ minWidth: '100px' }}
              />
            )}
          </div>
        ))}

        <button
          className="text-primary text-sm font-medium flex items-center gap-1 hover:text-primary/80 transition-colors"
          onClick={addCondition}
        >
          <span className="material-symbols-outlined text-base flex-shrink-0">add</span>
          <span className="hover:underline">Add Condition</span>
        </button>
      </div>

      {/* Query Result Preview */}
      {queryResultCount !== undefined && (
        <div className="p-4 rounded-lg bg-background-dark/50 border border-border-dark">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">info</span>
            <span className="text-sm font-medium text-text-primary">
              Found <span className="text-primary font-bold">{queryResultCount}</span> record
              {queryResultCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          className="flex items-center justify-center gap-2 w-full cursor-pointer overflow-hidden rounded-lg h-10 bg-primary text-background-dark text-sm font-bold leading-normal tracking-[0.015em] px-4 hover:bg-primary/90 transition-colors"
          onClick={handleRunQuery}
        >
          <span className="material-symbols-outlined text-lg">play_arrow</span>
          <span>Run Query</span>
        </button>
        <div className="flex gap-3">
          <button
            className="flex-1 flex items-center justify-center gap-2 cursor-pointer overflow-hidden rounded-lg h-10 bg-card-dark text-text-primary hover:bg-border-dark text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors"
            onClick={handleSaveQuery}
          >
            <span className="material-symbols-outlined text-lg">bookmark</span>
            <span>Save Query</span>
          </button>
          {onApplyToMain && (
            <button
              className="flex-1 flex items-center justify-center gap-2 cursor-pointer overflow-hidden rounded-lg h-10 bg-primary/20 text-primary hover:bg-primary/30 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors"
              onClick={handleApplyToMain}
            >
              <span className="material-symbols-outlined text-lg">check</span>
              <span>Apply to Main View</span>
            </button>
          )}
        </div>
      </div>

      {/* Save Query Modal */}
      {showSaveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowSaveModal(false)}
        >
          <div
            className="rounded-xl bg-card-dark border border-border-dark shadow-2xl w-full max-w-xl p-6"
            style={{
              width: '100%',
              maxWidth: '576px',
              minWidth: '400px',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                Save Query
              </h3>
              <button
                onClick={() => setShowSaveModal(false)}
                className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-4" style={{ width: '100%', minWidth: '0' }}>
              <div style={{ width: '100%', minWidth: '0' }}>
                <label
                  className="block text-sm font-medium text-text-primary mb-2"
                  style={{ width: '100%', minWidth: '0' }}
                >
                  Query Name
                </label>
                <input
                  type="text"
                  value={saveQueryName}
                  onChange={(e) => setSaveQueryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      confirmSaveQuery();
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-background-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                  style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                  placeholder="e.g., High Risk in US"
                  autoFocus
                />
              </div>
              <div className="flex gap-3" style={{ width: '100%', minWidth: '0' }}>
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-border-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium"
                  style={{ width: '100%', minWidth: '0' }}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSaveQuery}
                  disabled={!saveQueryName.trim()}
                  className={clsx(
                    'flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-colors',
                    saveQueryName.trim()
                      ? 'bg-primary text-background-dark hover:bg-primary/90'
                      : 'bg-primary/50 text-text-secondary cursor-not-allowed'
                  )}
                  style={{ width: '100%', minWidth: '0' }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

