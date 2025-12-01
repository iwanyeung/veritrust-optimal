'use client';

import { useMemo } from 'react';
import { NodeCategory, NodeTemplate, NodeType } from '@/types/workflow';
import { NODE_TEMPLATES, getNodeTemplatesByCategory, NODE_ICONS } from '@/lib/workflow-utils';

interface NodePaletteProps {
  onDragStart?: (event: React.DragEvent, template: NodeTemplate) => void;
}

const CATEGORY_LABELS: Record<NodeCategory, string> = {
  [NodeCategory.VERIFICATION]: 'Verification Nodes',
  [NodeCategory.AI_PROCESSING]: 'AI Processing',
  [NodeCategory.HUMAN_REVIEW]: 'Human Review',
  [NodeCategory.ACTIONS]: 'Actions',
  [NodeCategory.INTEGRATIONS]: 'Integrations',
};

export function NodePalette({ onDragStart }: NodePaletteProps) {
  const categories = useMemo(() => {
    return [
      NodeCategory.VERIFICATION,
      NodeCategory.AI_PROCESSING,
      NodeCategory.HUMAN_REVIEW,
      NodeCategory.ACTIONS,
      NodeCategory.INTEGRATIONS,
    ];
  }, []);

  const handleDragStart = (event: React.DragEvent, template: NodeTemplate) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify(template));
    event.dataTransfer.effectAllowed = 'move';
    onDragStart?.(event, template);
  };

  return (
    <aside className="w-72 bg-card-dark p-4 border-r border-border-dark flex flex-col gap-4 overflow-y-auto">
      <h3 className="text-lg font-bold text-text-primary font-display">Nodes</h3>
      
      <div className="flex flex-col gap-4">
        {categories.map((category) => {
          const templates = getNodeTemplatesByCategory(category);
          
          return (
            <div key={category}>
              <p className="mb-2 text-sm font-semibold text-text-secondary uppercase font-display">
                {CATEGORY_LABELS[category]}
              </p>
              <div className="flex flex-col gap-2">
                {templates.map((template) => (
                  <div
                    key={template.type}
                    draggable
                    onDragStart={(e) => handleDragStart(e, template)}
                    className="flex items-center gap-3 p-3 transition-colors bg-border-dark/30 rounded-lg cursor-grab hover:bg-primary/10 active:cursor-grabbing"
                  >
                    <span className="material-symbols-outlined text-primary">
                      {NODE_ICONS[template.type]}
                    </span>
                    <span className="text-sm font-medium text-text-primary font-display">
                      {template.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

