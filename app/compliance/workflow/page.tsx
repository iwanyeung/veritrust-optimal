'use client';

import { useState, useCallback, useEffect } from 'react';
import { ReactFlowProvider, useNodesState, useEdgesState, addEdge, Connection, Edge } from 'reactflow';
import { NodePalette } from '@/components/workflow/NodePalette';
import { WorkflowCanvas } from '@/components/workflow/WorkflowCanvas';
import { NodeConfigPanel } from '@/components/workflow/NodeConfigPanel';
import { WorkflowToolbar } from '@/components/workflow/WorkflowToolbar';
import { WorkflowNode, WorkflowTemplate } from '@/types/workflow';
import { validateWorkflow, createDefaultWeb3Workflow } from '@/lib/workflow-utils';

function WorkflowEditorContent() {
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode['data']>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [template, setTemplate] = useState<WorkflowTemplate>(WorkflowTemplate.WEB3_STANDARD);
  const [isInitialized, setIsInitialized] = useState(false);

  // 初始化默认工作流 - 仅在首次加载且没有节点时执行
  useEffect(() => {
    if (!isInitialized && nodes.length === 0 && edges.length === 0) {
      try {
        const defaultWorkflow = createDefaultWeb3Workflow();
        setNodes(defaultWorkflow.nodes as any);
        setEdges(defaultWorkflow.edges);
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing default workflow:', error);
      }
    }
  }, [isInitialized, nodes.length, edges.length, setNodes, setEdges]);

  // 处理模板切换 - 清空画布并重新加载对应模板
  const handleTemplateChange = useCallback((newTemplate: WorkflowTemplate) => {
    // 清空画布
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    
    // 更新模板
    setTemplate(newTemplate);
    
    // 如果切换到 Web3 Standard，加载默认工作流
    if (newTemplate === WorkflowTemplate.WEB3_STANDARD) {
      try {
        const defaultWorkflow = createDefaultWeb3Workflow();
        // 延迟加载，确保画布已清空
        setTimeout(() => {
          setNodes(defaultWorkflow.nodes as any);
          setEdges(defaultWorkflow.edges);
        }, 0);
      } catch (error) {
        console.error('Error loading default workflow:', error);
      }
    }
    // Banking Basic 和 Custom 模板保持画布为空，让用户自己构建
  }, [setNodes, setEdges]);

  const selectedNode = (nodes.find(node => node.id === selectedNodeId) as WorkflowNode | undefined) || null;

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges]
  );

  const handleNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    setSelectedNodeId(node.id === selectedNodeId ? null : node.id);
  }, [selectedNodeId]);

  const handleConfigChange = useCallback((nodeId: string, config: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                config: {
                  ...(node.data.config || {}),
                  ...config,
                },
              },
            }
          : node
      )
    );
  }, [setNodes]);

  const handleSaveTemplate = useCallback(() => {
    const workflowData = {
      nodes,
      edges,
      template,
      timestamp: new Date().toISOString(),
    };
    console.log('Saving workflow template:', workflowData);
    // TODO: 实现保存到后端或本地存储
    alert('Workflow template saved!');
  }, [nodes, edges, template]);

  const handleTestWorkflow = useCallback(() => {
    const workflowNodes = nodes as unknown as WorkflowNode[];
    const validation = validateWorkflow(workflowNodes, edges);
    if (validation.valid) {
      console.log('Testing workflow:', { nodes, edges });
      // TODO: 实现工作流测试逻辑
      alert('Workflow test started!');
    } else {
      alert(`Workflow validation failed:\n${validation.errors.join('\n')}`);
    }
  }, [nodes, edges]);

  const handleDeploy = useCallback(() => {
    const workflowNodes = nodes as unknown as WorkflowNode[];
    const validation = validateWorkflow(workflowNodes, edges);
    if (validation.valid) {
      console.log('Deploying workflow:', { nodes, edges });
      // TODO: 实现部署到生产环境的逻辑
      if (confirm('Are you sure you want to deploy this workflow to production?')) {
        alert('Workflow deployed successfully!');
      }
    } else {
      alert(`Cannot deploy: Workflow validation failed:\n${validation.errors.join('\n')}`);
    }
  }, [nodes, edges]);

  return (
    <div className="flex flex-col h-[100vh] w-full overflow-hidden">
      <WorkflowToolbar
        template={template}
        onTemplateChange={handleTemplateChange}
        onSaveTemplate={handleSaveTemplate}
        onTestWorkflow={handleTestWorkflow}
        onDeploy={handleDeploy}
      />

      <div className="flex flex-1 overflow-hidden w-full min-h-0">
        <NodePalette />
        
        <WorkflowCanvas
          nodes={nodes as unknown as WorkflowNode[]}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={handleNodeClick}
          selectedNodeId={selectedNodeId}
        />

        <NodeConfigPanel
          selectedNode={selectedNode}
          onConfigChange={handleConfigChange}
        />
      </div>
    </div>
  );
}

export default function WorkflowEditorPage() {
  return (
    <ReactFlowProvider>
      <WorkflowEditorContent />
    </ReactFlowProvider>
  );
}
