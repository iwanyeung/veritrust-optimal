'use client';

import { WorkflowTemplate } from '@/types/workflow';
import { Button } from '@/components/shared/Button';
import { CustomSelect } from '@/components/compliance/CustomSelect';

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
  workflowName = 'Compliance Workflow Editor',
  workflowDescription = 'Drag and drop nodes to customize your client verification process',
  template = WorkflowTemplate.WEB3_STANDARD,
  onTemplateChange,
  onSaveTemplate,
  onTestWorkflow,
  onDeploy,
}: WorkflowToolbarProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
      <div className="flex flex-col">
        <h2 className="text-text-primary text-xl font-bold leading-tight">
          {workflowName}
        </h2>
        <p className="text-text-secondary text-sm font-normal leading-normal mt-1">
          {workflowDescription}
        </p>
      </div>
      
      <div className="flex items-center gap-2 ml-4 flex-1 justify-end">
        {/* 模板选择 */}
        <CustomSelect
          value={template}
          onChange={(value) => onTemplateChange?.(value as WorkflowTemplate)}
          options={[
            { value: WorkflowTemplate.WEB3_STANDARD, label: 'Web3 Standard' },
            { value: WorkflowTemplate.BANKING_BASIC, label: 'Banking Basic' },
            { value: WorkflowTemplate.CUSTOM, label: 'Custom' },
          ]}
          className="min-w-[160px]"
        />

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
    </header>
  );
}

