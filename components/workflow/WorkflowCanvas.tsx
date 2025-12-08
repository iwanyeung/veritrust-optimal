'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Connection,
  ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { CustomNode } from './CustomNode';
import { WorkflowNode, NodeTemplate } from '@/types/workflow';
import { createNodeFromTemplate } from '@/lib/workflow-utils';

const nodeTypes = {
  'workflow-node': CustomNode,
};

interface WorkflowCanvasProps {
  nodes: WorkflowNode[];
  edges: Edge[];
  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  onConnect: (connection: Connection) => void;
  onNodeClick?: (event: React.MouseEvent, node: Node) => void;
  selectedNodeId?: string | null;
}

export function WorkflowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  selectedNodeId,
}: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [showMiniMap, setShowMiniMap] = useState(true);

  // 当节点加载后自动调整视图
  useEffect(() => {
    if (reactFlowInstance && nodes.length > 0) {
      // 延迟执行以确保节点已完全渲染
      const timer = setTimeout(() => {
        reactFlowInstance.fitView({ 
          padding: 0.1, 
          duration: 400,
          minZoom: 0.5,
          maxZoom: 1.2,
        });
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [reactFlowInstance, nodes.length]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!reactFlowBounds || !reactFlowInstance) return;

      const templateData = event.dataTransfer.getData('application/reactflow');
      if (!templateData) return;

      try {
        const template: NodeTemplate = JSON.parse(templateData);
        const position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX - reactFlowBounds.left,
          y: event.clientY - reactFlowBounds.top,
        });

        const newNode = createNodeFromTemplate(template, position);
        onNodesChange([{ type: 'add', item: newNode }]);
      } catch (error) {
        console.error('Error creating node from template:', error);
      }
    },
    [reactFlowInstance, onNodesChange]
  );

  return (
    <div 
      ref={reactFlowWrapper}
      className="relative flex-1 bg-background-dark bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] overflow-hidden"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        fitView
        className="bg-transparent"
        connectionLineStyle={{ stroke: '#00FF85', strokeWidth: 2 }}
        defaultEdgeOptions={{
          style: { stroke: '#00FF85', strokeWidth: 2 },
          type: 'straight', // 默认使用直线连接，更容易对齐
          markerEnd: {
            type: 'arrowclosed' as any,
            color: '#00FF85',
          }, // 默认添加箭头标记（React Flow 会自动处理箭头）
        }}
      >
        <Background color="#1f2937" gap={24} />
        <Controls 
          className="!bg-card-dark !rounded-xl !shadow-2xl !shadow-black/20 !p-2"
          style={{
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
          }}
          showInteractive={false}
        />
        {showMiniMap && (
          <MiniMap
            className="!bg-card-dark !border !border-border-dark !rounded-xl !shadow-2xl !shadow-black/20 !overflow-hidden"
            style={{
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
            }}
            nodeColor="#10172B"
            nodeStrokeColor="#00FF85"
            nodeStrokeWidth={2}
            maskColor="rgba(0, 0, 0, 0.6)"
            pannable
            zoomable
          />
        )}
      </ReactFlow>

      {/* Minimap 切换按钮 */}
      <button
        onClick={() => setShowMiniMap(!showMiniMap)}
        className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-lg transition-colors bg-card-dark/80 backdrop-blur-sm border border-border-dark flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary/50"
        title={showMiniMap ? "Hide MiniMap" : "Show MiniMap"}
        aria-label={showMiniMap ? "Hide MiniMap" : "Show MiniMap"}
      >
        <span 
          className="material-symbols-outlined text-lg" 
          style={{ fontVariationSettings: showMiniMap ? "'FILL' 1" : "'FILL' 0" }}
        >
          map
        </span>
      </button>
    </div>
  );
}
