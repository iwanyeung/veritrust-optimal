'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { WorkflowNodeData } from '@/types/workflow';
import { clsx } from 'clsx';

export const CustomNode = memo(({ data, selected }: NodeProps<WorkflowNodeData>) => {
  const { label, icon, status, description } = data;

  return (
    <div className="relative">
      {/* 悬停提示信息 */}
      {description && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max p-2 text-xs bg-black text-white rounded-md opacity-0 invisible transition-all duration-200 pointer-events-none z-10 group-hover:opacity-100 group-hover:visible">
          {description}
        </div>
      )}
      
      {/* 节点容器 */}
      <div
        className={clsx(
          'group node-container relative flex flex-col items-center gap-2 p-3 bg-card-dark border rounded-lg w-44 transition-all',
          selected
            ? 'border-2 border-primary ring-4 ring-primary/20'
            : 'border-border-dark hover:border-primary/50'
        )}
      >
        {/* 左侧输入连接点 */}
        <Handle
          id="left-target"
          type="target"
          position={Position.Left}
          className="!bg-primary !w-3 !h-3 !border-2 !border-card-dark"
        />

        {/* 顶部连接点 - 输入 */}
        <Handle
          id="top-target"
          type="target"
          position={Position.Top}
          className="!bg-primary !w-3 !h-3 !border-2 !border-card-dark"
        />

        {/* 顶部连接点 - 输出 */}
        <Handle
          id="top-source"
          type="source"
          position={Position.Top}
          className="!bg-primary !w-3 !h-3 !border-2 !border-card-dark"
        />

        {/* 图标 - 如果是 Material Symbols 图标名称（只包含小写字母、数字和下划线），使用 material-symbols-outlined 类 */}
        {icon && (
          <span className={/^[a-z0-9_]+$/.test(icon) 
            ? `material-symbols-outlined text-2xl text-primary` 
            : `text-2xl`}>
            {icon}
          </span>
        )}

        {/* 标题 */}
        <p className="text-sm font-semibold text-center text-text-primary">{label}</p>

        {/* 状态标签 */}
        <div className="flex items-center gap-1.5 px-2 py-0.5 text-xs bg-border-dark/50 rounded-full">
          <span className="text-primary">✅</span>
          <span className="text-text-secondary">{status}</span>
        </div>

        {/* 底部连接点 - 输入 */}
        <Handle
          id="bottom-target"
          type="target"
          position={Position.Bottom}
          className="!bg-primary !w-3 !h-3 !border-2 !border-card-dark"
        />

        {/* 底部连接点 - 输出 */}
        <Handle
          id="bottom-source"
          type="source"
          position={Position.Bottom}
          className="!bg-primary !w-3 !h-3 !border-2 !border-card-dark"
        />

        {/* 右侧输出连接点 */}
        <Handle
          id="right-source"
          type="source"
          position={Position.Right}
          className="!bg-primary !w-3 !h-3 !border-2 !border-card-dark"
        />
      </div>
    </div>
  );
});

CustomNode.displayName = 'CustomNode';

