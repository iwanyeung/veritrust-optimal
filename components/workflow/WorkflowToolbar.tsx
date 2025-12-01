'use client';

import { WorkflowTemplate } from '@/types/workflow';
import { Button } from '@/components/shared/Button';

interface WorkflowToolbarProps {
  workflowName?: string;
  workflowDescription?: string;
  template?: WorkflowTemplate;
  onTemplateChange?: (template: WorkflowTemplate) => void;
  onSaveTemplate?: () => void;
  onTestWorkflow?: () => void;
  onDeploy?: () => void;
}

export function WorkflowToolbar({
  workflowName = 'Compliance Workflow Editor - Web3 Onboarding Template',
  workflowDescription = 'Drag and drop nodes to customize your client verification process',
  template = WorkflowTemplate.WEB3_STANDARD,
  onTemplateChange,
  onSaveTemplate,
  onTestWorkflow,
  onDeploy,
}: WorkflowToolbarProps) {
  return (
    <header className="bg-card-dark border-b border-border-dark p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 className="text-text-primary text-2xl font-bold leading-tight tracking-[-0.03em] font-display">
            {workflowName}
          </h2>
          <p className="text-text-secondary text-sm font-normal leading-normal font-display mt-1">
            {workflowDescription}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* 模板选择 */}
          <div className="relative">
            <select
              value={template}
              onChange={(e) => onTemplateChange?.(e.target.value as WorkflowTemplate)}
              className="w-full pl-3 pr-10 py-2 text-sm text-text-primary bg-card-dark border border-border-dark rounded-lg focus:ring-primary focus:border-primary appearance-none"
            >
              <option value={WorkflowTemplate.WEB3_STANDARD}>Web3 Standard</option>
              <option value={WorkflowTemplate.BANKING_BASIC}>Banking Basic</option>
              <option value={WorkflowTemplate.CUSTOM}>Custom</option>
            </select>
            <span className="material-symbols-outlined text-text-secondary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ fontSize: '20px' }}>
              expand_more
            </span>
          </div>

          {/* 保存模板按钮 */}
          <Button
            variant="secondary"
            size="md"
            onClick={onSaveTemplate}
            className="border-border-dark hover:bg-border-dark/50"
          >
            <span className="truncate">Save as Template</span>
          </Button>

          {/* 测试工作流按钮 */}
          <Button
            variant="secondary"
            size="md"
            onClick={onTestWorkflow}
            className="border-border-dark hover:bg-border-dark/50"
          >
            <span className="truncate">Test Workflow</span>
          </Button>

          {/* 部署按钮 */}
          <Button
            variant="primary"
            size="md"
            onClick={onDeploy}
            className="bg-primary text-background-dark hover:bg-primary/90"
          >
            <span className="material-symbols-outlined mr-2" style={{ fontSize: '20px' }}>
              rocket_launch
            </span>
            <span className="truncate">Deploy to Live</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

