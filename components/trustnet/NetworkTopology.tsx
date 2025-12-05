'use client';

import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  ReactFlowInstance,
  useNodesState,
  useEdgesState,
  MarkerType,
  ConnectionMode,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { clsx } from 'clsx';
import * as d3 from 'd3';

// 网络节点类型定义
export type NodeStatus = 'active' | 'inactive' | 'potential';

export interface NetworkNode {
  id: string;
  name: string;
  type: 'center' | 'tier1' | 'tier2';
  status: NodeStatus;
  position: { x: number; y: number };
  data?: {
    organization?: string;
    description?: string;
    connections?: number;
    dataPackages?: number;
    agreements?: number;
    lastUpdated?: string;
  };
}

export interface NetworkEdge {
  id: string;
  source: string;
  target: string;
  status: NodeStatus;
  data?: {
    agreementType?: string;
    dataFlow?: string;
    establishedDate?: string;
  };
}

interface NetworkTopologyProps {
  filter?: 'all' | 'active' | 'inactive' | 'potential';
  searchQuery?: string;
  onNodeClick?: (node: NetworkNode) => void;
  onEdgeClick?: (edge: NetworkEdge) => void;
}

// 生成8个方向的 Handle（用于圆形节点，使连接更平滑）
// 使用自定义 style 来精确定位 Handle 在圆周上的位置
const generateCircularHandles = (type: 'target' | 'source', nodeSize: number) => {
  const radius = nodeSize / 2;
  // 8个方向的角度：0度（右）、45度（右下）、90度（下）、135度（左下）、180度（左）、225度（左上）、270度（上）、315度（右上）
  const angles = [
    { angle: 0, direction: 'right', position: Position.Right },
    { angle: 45, direction: 'bottom-right', position: Position.Bottom },
    { angle: 90, direction: 'bottom', position: Position.Bottom },
    { angle: 135, direction: 'bottom-left', position: Position.Bottom },
    { angle: 180, direction: 'left', position: Position.Left },
    { angle: 225, direction: 'top-left', position: Position.Left },
    { angle: 270, direction: 'top', position: Position.Top },
    { angle: 315, direction: 'top-right', position: Position.Top },
  ];
  
  return angles.map(({ angle, direction, position }) => {
    const radian = (angle * Math.PI) / 180;
    // 计算 Handle 在圆周上的位置（相对于节点中心，使用百分比）
    const xPercent = 50 + 50 * Math.cos(radian);
    const yPercent = 50 + 50 * Math.sin(radian);
    
    return (
      <Handle
        key={`${type}-${direction}`}
        id={type === 'source' ? `${direction}-source` : direction}
        type={type}
        position={position}
        style={{
          left: `${xPercent}%`,
          top: `${yPercent}%`,
          transform: 'translate(-50%, -50%)',
        }}
        className="!bg-[#06B6D4]/40 !w-1.5 !h-1.5 !border-0 !opacity-0 hover:!opacity-100 !transition-opacity"
      />
    );
  });
};

// 获取状态颜色
const getStatusColor = (status: NodeStatus) => {
  switch (status) {
    case 'active':
      return '#06B6D4';
    case 'inactive':
      return '#0EA5E9';
    case 'potential':
      return '#6c757d';
    default:
      return '#06B6D4';
  }
};

// 获取状态图标（使用 Material Symbols）
const getStatusIcon = (status: NodeStatus) => {
  switch (status) {
    case 'active':
      return 'check_circle';
    case 'inactive':
      return 'pause_circle';
    case 'potential':
      return 'schedule';
    default:
      return 'check_circle';
  }
};

// 根据连接方向计算状态标记位置
const getStatusBadgePosition = (connectionDirection: string) => {
  // 如果箭头在右上角，则指示标记在左上角
  if (connectionDirection === 'top-right') {
    return 'top-left';
  }
  // 如果箭头在左上角，则指示标记在右上角
  if (connectionDirection === 'top-left') {
    return 'top-right';
  }
  // 如果箭头在顶部（top），则指示标记在右上角
  if (connectionDirection === 'top') {
    return 'top-right';
  }
  // 如果箭头在左下角或右下角，则指示标记都在右上角
  if (connectionDirection === 'bottom-left' || connectionDirection === 'bottom-right' || connectionDirection === 'bottom') {
    return 'top-right';
  }
  // 如果箭头在左侧（left），则指示标记在右上角
  if (connectionDirection === 'left') {
    return 'top-right';
  }
  // 如果箭头在右侧（right），则指示标记在左上角
  if (connectionDirection === 'right') {
    return 'top-left';
  }
  // 默认在右上角
  return 'top-right';
};

// 自定义节点组件
function CustomNetworkNode({ data, selected }: { data: any; selected: boolean }) {
  const { type, status, name, organization, connectionDirection = 'top' } = data;
  const isCenter = type === 'center';
  const isTier1 = type === 'tier1';
  const isTier2 = type === 'tier2';

  const statusColor = getStatusColor(status);
  const badgePosition = getStatusBadgePosition(connectionDirection);

  if (isCenter) {
    return (
      <div
        className={clsx(
          'group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-2 transition-all',
          selected && 'ring-2 ring-[#06B6D4] ring-offset-2 ring-offset-background-dark'
        )}
        style={{
          borderColor: statusColor,
          backgroundColor: `${statusColor}20`,
          boxShadow: selected
            ? `0 0 30px ${statusColor}50`
            : `0 0 20px ${statusColor}30`,
        }}
      >
        {generateCircularHandles('target', 96)}
        {generateCircularHandles('source', 96)}
        <span className="text-center text-xs font-bold text-text-primary leading-tight">
          {name.split(' ').map((word: string, i: number) => (
            <span key={i}>
              {word}
              {i < name.split(' ').length - 1 && <br />}
            </span>
          ))}
        </span>
        {/* Hover Tooltip */}
        <div className="absolute -bottom-20 left-1/2 w-56 -translate-x-1/2 scale-0 rounded-lg bg-card-dark p-3 text-center text-sm opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 border border-[#06B6D4]/30 z-50 pointer-events-none">
          <p className="font-bold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
            {organization || name}
          </p>
          <p className="text-text-secondary text-xs mt-1" style={{ width: '100%', minWidth: '0' }}>
            Central Hub
          </p>
          <p className="mt-1 text-xs text-[#06B6D4]" style={{ width: '100%', minWidth: '0' }}>
            Status: Fully Operational
          </p>
        </div>
      </div>
    );
  }

  if (isTier1) {
    const statusIconName = getStatusIcon(status);
    const isActive = status === 'active';
    const isInactive = status === 'inactive';
    const isPotential = status === 'potential';

    return (
      <div
        className={clsx(
          'group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border transition-all',
          selected && 'ring-2 ring-[#06B6D4] ring-offset-2 ring-offset-background-dark',
          isActive && 'border-2',
          isInactive && 'border',
          isPotential && 'border'
        )}
        style={{
          borderColor: statusColor,
          backgroundColor: isActive ? `${statusColor}15` : isInactive ? 'transparent' : `${statusColor}20`,
        }}
      >
        {generateCircularHandles('target', 56)}
        {generateCircularHandles('source', 56)}
        <div className="flex flex-col items-center justify-center gap-0.5">
          <span className="text-center text-[10px] font-semibold text-text-primary leading-tight">
            Direct
          </span>
          <span className="text-center text-[10px] font-semibold text-text-primary leading-tight">
            Partner
          </span>
        </div>
        {/* Status Icon Badge - 根据连接方向动态调整位置 */}
        <div
          className={clsx(
            'absolute w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 z-10',
            badgePosition === 'top-left' && '-top-1 -left-1',
            badgePosition === 'top-right' && '-top-1 -right-1',
            isActive && 'bg-[#06B6D4] text-background-dark',
            isInactive && 'border border-[#0EA5E9] bg-transparent text-[#0EA5E9]',
            isPotential && 'bg-[#6c757d]/30 text-[#6c757d]'
          )}
        >
          <span className={clsx(
            'material-symbols-outlined text-[10px]',
            isActive && 'text-background-dark',
            isInactive && 'text-[#0EA5E9]',
            isPotential && 'text-[#6c757d]'
          )}>
            {statusIconName}
          </span>
        </div>
        {/* Hover Tooltip */}
        <div className="absolute -bottom-16 left-1/2 w-48 -translate-x-1/2 scale-0 rounded-lg bg-card-dark p-3 text-center text-sm opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 border border-[#06B6D4]/30 z-50 pointer-events-none">
          <p className="font-bold text-text-primary text-xs" style={{ width: '100%', minWidth: '0' }}>
            {organization || name}
          </p>
          <p className="text-text-secondary text-[10px] mt-1" style={{ width: '100%', minWidth: '0' }}>
            {status === 'active' ? 'Active Partner' : status === 'inactive' ? 'Inactive' : 'Potential Partner'}
          </p>
        </div>
      </div>
    );
  }

  // Tier 2 (Extended Network)
  const statusIconName = getStatusIcon(status);
  const isActive = status === 'active';
  const isInactive = status === 'inactive';
  const isPotential = status === 'potential';

  return (
    <div
      className={clsx(
        'group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all',
        selected && 'ring-2 ring-[#06B6D4] ring-offset-2 ring-offset-background-dark',
        isInactive && 'border'
      )}
      style={{
        backgroundColor: isActive ? `${statusColor}40` : isInactive ? `${statusColor}20` : `${statusColor}30`,
        borderColor: isInactive ? statusColor : undefined,
      }}
    >
      {generateCircularHandles('target', 40)}
      {generateCircularHandles('source', 40)}
      <div className="flex flex-col items-center justify-center gap-0 leading-none">
        <span className="text-center text-[8px] font-semibold text-text-primary leading-tight">
          Extended
        </span>
        <span className="text-center text-[8px] font-semibold text-text-primary leading-tight">
          Network
        </span>
      </div>
      {/* Status Icon Badge - 根据连接方向动态调整位置 */}
      <div
        className={clsx(
          'absolute w-3 h-3 rounded-full flex items-center justify-center flex-shrink-0 z-10',
          badgePosition === 'top-left' && '-top-0.5 -left-0.5',
          badgePosition === 'top-right' && '-top-0.5 -right-0.5',
          isActive && 'bg-[#06B6D4] text-background-dark',
          isInactive && 'border border-[#0EA5E9] bg-transparent text-[#0EA5E9]',
          isPotential && 'bg-[#6c757d]/30 text-[#6c757d]'
        )}
      >
        <span className={clsx(
          'material-symbols-outlined text-[8px]',
          isActive && 'text-background-dark',
          isInactive && 'text-[#0EA5E9]',
          isPotential && 'text-[#6c757d]'
        )}>
          {statusIconName}
        </span>
      </div>
      {/* Hover Tooltip */}
      <div className="absolute -bottom-12 left-1/2 w-40 -translate-x-1/2 scale-0 rounded-lg bg-card-dark p-2 text-center text-xs opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 border border-[#06B6D4]/30 z-50 pointer-events-none">
        <p className="font-semibold text-text-primary text-[10px]" style={{ width: '100%', minWidth: '0' }}>
          Extended Network
        </p>
        <p className="text-text-secondary text-[9px] mt-0.5" style={{ width: '100%', minWidth: '0' }}>
          {status === 'active' ? 'Active' : status === 'inactive' ? 'Inactive' : 'Potential'}
        </p>
      </div>
    </div>
  );
}

const nodeTypes = {
  'network-node': CustomNetworkNode,
};

export function NetworkTopology({
  filter = 'all',
  searchQuery = '',
  onNodeClick,
  onEdgeClick,
}: NetworkTopologyProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; nodeId?: string } | null>(null);
  const [useForceLayout, setUseForceLayout] = useState(false);
  const [showMiniMap, setShowMiniMap] = useState(true);

  // Mock 数据 - 网络节点
  const mockNodes: NetworkNode[] = useMemo(
    () => [
      {
        id: 'center',
        name: 'Your Organization',
        type: 'center',
        status: 'active',
        position: { x: 400, y: 300 },
        data: {
          organization: 'VeriTrust Inc.',
          description: 'Central Hub',
          connections: 142,
          dataPackages: 1204,
          agreements: 89,
        },
      },
      {
        id: 'tier1-1',
        name: 'Tier 1',
        type: 'tier1',
        status: 'active',
        position: { x: 250, y: 150 },
        data: {
          organization: 'Partner A',
          connections: 45,
        },
      },
      {
        id: 'tier1-2',
        name: 'Tier 1',
        type: 'tier1',
        status: 'active',
        position: { x: 250, y: 450 },
        data: {
          organization: 'Partner B',
          connections: 32,
        },
      },
      {
        id: 'tier1-3',
        name: 'Tier 1',
        type: 'tier1',
        status: 'inactive',
        position: { x: 550, y: 150 },
        data: {
          organization: 'Partner C',
          connections: 18,
        },
      },
      {
        id: 'tier1-4',
        name: 'Tier 1',
        type: 'tier1',
        status: 'potential',
        position: { x: 550, y: 450 },
        data: {
          organization: 'Partner D',
          connections: 0,
        },
      },
      {
        id: 'tier2-1',
        name: 'Tier 2',
        type: 'tier2',
        status: 'active',
        position: { x: 150, y: 100 },
        data: {
          organization: 'Sub Partner 1',
        },
      },
      {
        id: 'tier2-2',
        name: 'Tier 2',
        type: 'tier2',
        status: 'potential',
        position: { x: 650, y: 500 },
        data: {
          organization: 'Sub Partner 2',
        },
      },
    ],
    []
  );

  // Mock 数据 - 连接线
  const mockEdges: NetworkEdge[] = useMemo(
    () => [
      {
        id: 'edge-center-tier1-1',
        source: 'center',
        target: 'tier1-1',
        status: 'active',
        data: {
          agreementType: 'Full Integration',
          establishedDate: '2024-01-15',
        },
      },
      {
        id: 'edge-center-tier1-2',
        source: 'center',
        target: 'tier1-2',
        status: 'active',
        data: {
          agreementType: 'Standard Partnership',
          establishedDate: '2024-02-20',
        },
      },
      {
        id: 'edge-center-tier1-3',
        source: 'center',
        target: 'tier1-3',
        status: 'inactive',
        data: {
          agreementType: 'Minimal Trust',
          establishedDate: '2023-12-10',
        },
      },
      {
        id: 'edge-center-tier1-4',
        source: 'center',
        target: 'tier1-4',
        status: 'potential',
      },
      {
        id: 'edge-tier1-1-tier2-1',
        source: 'tier1-1',
        target: 'tier2-1',
        status: 'active',
      },
      {
        id: 'edge-tier1-4-tier2-2',
        source: 'tier1-4',
        target: 'tier2-2',
        status: 'potential',
      },
    ],
    []
  );

  // 根据筛选条件过滤节点和边
  const filteredNodes = useMemo(() => {
    if (filter === 'all') return mockNodes;
    return mockNodes.filter((node) => {
      if (filter === 'active') return node.status === 'active';
      if (filter === 'inactive') return node.status === 'inactive';
      if (filter === 'potential') return node.status === 'potential';
      return true;
    });
  }, [filter, mockNodes]);

  const filteredEdges = useMemo(() => {
    if (filter === 'all') return mockEdges;
    return mockEdges.filter((edge) => {
      const sourceNode = mockNodes.find((n) => n.id === edge.source);
      const targetNode = mockNodes.find((n) => n.id === edge.target);
      if (filter === 'active') {
        return edge.status === 'active' && sourceNode?.status === 'active' && targetNode?.status === 'active';
      }
      if (filter === 'inactive') {
        return edge.status === 'inactive' || sourceNode?.status === 'inactive' || targetNode?.status === 'inactive';
      }
      if (filter === 'potential') {
        return edge.status === 'potential' || sourceNode?.status === 'potential' || targetNode?.status === 'potential';
      }
      return true;
    });
  }, [filter, mockEdges, mockNodes]);

  // 根据搜索查询过滤
  const searchFilteredNodes = useMemo(() => {
    if (!searchQuery.trim()) return filteredNodes;
    const query = searchQuery.toLowerCase();
    return filteredNodes.filter(
      (node) =>
        node.name.toLowerCase().includes(query) ||
        node.data?.organization?.toLowerCase().includes(query) ||
        node.id.toLowerCase().includes(query)
    );
  }, [searchQuery, filteredNodes]);

  // 力导向布局计算
  const calculateForceLayout = useCallback(
    (nodes: NetworkNode[], edges: NetworkEdge[], width: number = 800, height: number = 600) => {
      if (!useForceLayout || nodes.length === 0) {
        return nodes.map((node) => node.position);
      }

      // 创建节点数据（包含初始位置）
      const nodeData = nodes.map((node) => ({
        id: node.id,
        type: node.type,
        x: node.position.x,
        y: node.position.y,
      }));

      // 创建连接数据
      const linkData = edges.map((edge) => ({
        source: edge.source,
        target: edge.target,
      }));

      // 创建 d3-force 模拟
      const simulation = d3
        .forceSimulation(nodeData as any)
        .force(
          'link',
          d3
            .forceLink(linkData as any)
            .id((d: any) => d.id)
            .distance((d: any) => {
              // 根据节点类型设置不同的连接距离
              const sourceNode = nodes.find((n) => n.id === d.source.id || n.id === d.source);
              const targetNode = nodes.find((n) => n.id === d.target.id || n.id === d.target);
              if (sourceNode?.type === 'center' || targetNode?.type === 'center') return 200;
              if (sourceNode?.type === 'tier1' || targetNode?.type === 'tier1') return 150;
              return 100;
            })
        )
        .force('charge', d3.forceManyBody().strength((d: any) => {
          // 根据节点类型设置不同的排斥力
          const node = nodes.find((n) => n.id === d.id);
          if (node?.type === 'center') return -800;
          if (node?.type === 'tier1') return -400;
          return -200;
        }))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide().radius((d: any) => {
          const node = nodes.find((n) => n.id === d.id);
          if (node?.type === 'center') return 50;
          if (node?.type === 'tier1') return 30;
          return 20;
        }))
        .stop();

      // 运行模拟直到稳定
      for (let i = 0; i < 300; ++i) {
        simulation.tick();
      }

      // 提取位置
      const positions: { [key: string]: { x: number; y: number } } = {};
      (simulation.nodes() as any[]).forEach((node: any) => {
        positions[node.id] = { x: node.x || width / 2, y: node.y || height / 2 };
      });

      // 返回更新后的节点位置
      return nodes.map((node) => positions[node.id] || node.position);
    },
    [useForceLayout]
  );

  // 根据节点位置计算最佳连接点（8个方向）
  const getOptimalHandles = useCallback(
    (sourceNode: Node | undefined, targetNode: Node | undefined): { sourceHandle: string; targetHandle: string } => {
      if (!sourceNode || !targetNode) {
        return { sourceHandle: 'bottom-source', targetHandle: 'top' };
      }

      const dx = targetNode.position.x - sourceNode.position.x;
      const dy = targetNode.position.y - sourceNode.position.y;
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      // 将角度转换为 0-360 范围
      const normalizedAngle = angle < 0 ? angle + 360 : angle;

      // 根据角度选择 sourceHandle（8个方向）
      let sourceHandle: string;
      if (normalizedAngle >= 337.5 || normalizedAngle < 22.5) {
        sourceHandle = 'right-source'; // 0度：右侧
      } else if (normalizedAngle >= 22.5 && normalizedAngle < 67.5) {
        sourceHandle = 'bottom-right-source'; // 45度：右下
      } else if (normalizedAngle >= 67.5 && normalizedAngle < 112.5) {
        sourceHandle = 'bottom-source'; // 90度：下方
      } else if (normalizedAngle >= 112.5 && normalizedAngle < 157.5) {
        sourceHandle = 'bottom-left-source'; // 135度：左下
      } else if (normalizedAngle >= 157.5 && normalizedAngle < 202.5) {
        sourceHandle = 'left-source'; // 180度：左侧
      } else if (normalizedAngle >= 202.5 && normalizedAngle < 247.5) {
        sourceHandle = 'top-left-source'; // 225度：左上
      } else if (normalizedAngle >= 247.5 && normalizedAngle < 292.5) {
        sourceHandle = 'top-source'; // 270度：上方
      } else {
        sourceHandle = 'top-right-source'; // 315度：右上
      }

      // 根据角度选择 targetHandle（相反方向，8个方向）
      let targetHandle: string;
      const oppositeAngle = (normalizedAngle + 180) % 360;
      if (oppositeAngle >= 337.5 || oppositeAngle < 22.5) {
        targetHandle = 'right'; // 0度：右侧
      } else if (oppositeAngle >= 22.5 && oppositeAngle < 67.5) {
        targetHandle = 'bottom-right'; // 45度：右下
      } else if (oppositeAngle >= 67.5 && oppositeAngle < 112.5) {
        targetHandle = 'bottom'; // 90度：下方
      } else if (oppositeAngle >= 112.5 && oppositeAngle < 157.5) {
        targetHandle = 'bottom-left'; // 135度：左下
      } else if (oppositeAngle >= 157.5 && oppositeAngle < 202.5) {
        targetHandle = 'left'; // 180度：左侧
      } else if (oppositeAngle >= 202.5 && oppositeAngle < 247.5) {
        targetHandle = 'top-left'; // 225度：左上
      } else if (oppositeAngle >= 247.5 && oppositeAngle < 292.5) {
        targetHandle = 'top'; // 270度：上方
      } else {
        targetHandle = 'top-right'; // 315度：右上
      }

      return { sourceHandle, targetHandle };
    },
    []
  );

  // 转换为 ReactFlow 节点格式（带力导向布局）
  const reactFlowNodes: Node[] = useMemo(() => {
    const positions = calculateForceLayout(searchFilteredNodes, filteredEdges, 800, 450);
    
    // 创建临时节点用于计算连接方向
    const tempNodes: Node[] = searchFilteredNodes.map((node, index) => ({
      id: node.id,
      type: 'network-node',
      position: positions[index] || node.position,
      data: {},
    }));
    
    // 计算每个节点的主要连接方向（箭头进入的方向）
    const nodeConnectionDirections: { [nodeId: string]: string } = {};
    filteredEdges.forEach((edge) => {
      const sourceNode = tempNodes.find((n) => n.id === edge.source);
      const targetNode = tempNodes.find((n) => n.id === edge.target);
      
      if (sourceNode && targetNode) {
        const { targetHandle } = getOptimalHandles(sourceNode, targetNode);
        // 记录目标节点的连接方向（箭头进入的方向）
        if (!nodeConnectionDirections[edge.target]) {
          nodeConnectionDirections[edge.target] = targetHandle;
        }
      }
    });
    
    return searchFilteredNodes.map((node, index) => {
      // 获取该节点的主要连接方向
      const connectionDirection = nodeConnectionDirections[node.id] || 'top';
      
      return {
        id: node.id,
        type: 'network-node',
        position: positions[index] || node.position,
        data: {
          ...node.data,
          type: node.type,
          status: node.status,
          name: node.name,
          organization: node.data?.organization || node.name,
          connectionDirection, // 添加连接方向信息
        },
        selected: selectedNodeId === node.id,
      };
    });
  }, [searchFilteredNodes, filteredEdges, selectedNodeId, calculateForceLayout, getOptimalHandles]);

  // 转换为 ReactFlow 边格式
  const reactFlowEdges: Edge[] = useMemo(
    () =>
      filteredEdges
        .filter((edge) => {
          const sourceExists = searchFilteredNodes.some((n) => n.id === edge.source);
          const targetExists = searchFilteredNodes.some((n) => n.id === edge.target);
          return sourceExists && targetExists;
        })
        .map((edge) => {
          const sourceNode = reactFlowNodes.find((n) => n.id === edge.source);
          const targetNode = reactFlowNodes.find((n) => n.id === edge.target);
          const { sourceHandle, targetHandle } = getOptimalHandles(sourceNode, targetNode);

          const getEdgeColor = (status: NodeStatus) => {
            switch (status) {
              case 'active':
                return '#06B6D4';
              case 'inactive':
                return '#0EA5E9';
              case 'potential':
                return '#6c757d';
              default:
                return '#06B6D4';
            }
          };

          const edgeColor = getEdgeColor(edge.status);
          
          return {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            sourceHandle,
            targetHandle,
            type: 'straight',
            animated: edge.status === 'active',
            style: {
              stroke: edgeColor,
              strokeWidth: edge.status === 'active' ? 3 : 2.5,
              strokeDasharray: edge.status === 'inactive' ? '5,5' : undefined,
              opacity: 1,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: edgeColor,
              width: 12,
              height: 12,
            },
            selected: selectedEdgeId === edge.id,
            data: edge.data,
            zIndex: 1,
          };
        }),
    [filteredEdges, searchFilteredNodes, selectedEdgeId, reactFlowNodes, getOptimalHandles]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(reactFlowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(reactFlowEdges);

  // 当过滤或搜索条件改变时更新节点和边
  // 使用稳定的键作为依赖，避免依赖数组大小变化
  const nodesKey = useMemo(() => reactFlowNodes.map(n => n.id).join(','), [reactFlowNodes]);
  const edgesKey = useMemo(() => reactFlowEdges.map(e => `${e.id}:${e.source}-${e.target}`).join(','), [reactFlowEdges]);

  useEffect(() => {
    setNodes(reactFlowNodes);
  }, [nodesKey, reactFlowNodes, setNodes]);

  useEffect(() => {
    setEdges(reactFlowEdges);
  }, [edgesKey, reactFlowEdges, setEdges]);

  // 节点点击处理
  const handleNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      setSelectedNodeId(node.id);
      setSelectedEdgeId(null);
      const networkNode = mockNodes.find((n) => n.id === node.id);
      if (networkNode && onNodeClick) {
        onNodeClick(networkNode);
      }
    },
    [mockNodes, onNodeClick]
  );

  // 边点击处理
  const handleEdgeClick = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      setSelectedEdgeId(edge.id);
      setSelectedNodeId(null);
      const networkEdge = mockEdges.find((e) => e.id === edge.id);
      if (networkEdge && onEdgeClick) {
        onEdgeClick(networkEdge);
      }
    },
    [mockEdges, onEdgeClick]
  );


  // 节点搜索和定位
  const handleSearchAndLocate = useCallback(
    (nodeId: string) => {
      if (reactFlowInstance) {
        const node = nodes.find((n) => n.id === nodeId);
        if (node) {
          reactFlowInstance.setCenter(node.position.x, node.position.y, { zoom: 1.2, duration: 500 });
          setSelectedNodeId(nodeId);
        }
      }
    },
    [reactFlowInstance, nodes]
  );

  // 右键菜单
  const handleContextMenu = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      const nodeId = (event.target as HTMLElement).closest('.react-flow__node')?.getAttribute('data-id');
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        nodeId: nodeId || undefined,
      });
    },
    []
  );

  // 关闭右键菜单
  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    if (contextMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [contextMenu]);

  // 缩放变化监听
  const handleZoomChange = useCallback((transform: any) => {
    if (transform && transform.zoom !== undefined) {
      setZoom(transform.zoom);
    }
  }, []);

  return (
    <div className="relative w-full h-full trustnet-network-topology">
      <div
        ref={reactFlowWrapper}
        className="relative w-full h-[450px] rounded-md bg-background-dark/50"
        onContextMenu={handleContextMenu}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onEdgeClick={handleEdgeClick}
          onInit={setReactFlowInstance}
          onMove={handleZoomChange}
          nodeTypes={nodeTypes}
          connectionMode={ConnectionMode.Loose}
          fitView
          minZoom={0.3}
          maxZoom={2}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          className="bg-transparent"
          edgesUpdatable={false}
          edgesFocusable={true}
          defaultEdgeOptions={{
            type: 'straight',
            animated: false,
            style: { 
              strokeWidth: 2.5,
              opacity: 1,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 12,
              height: 12,
            },
          }}
        >
          <Background color="#1f2937" gap={24} size={1} />
          <Controls
            className="!bg-transparent !p-1"
            showInteractive={false}
          />
          {showMiniMap && (
            <MiniMap
              className="!bg-card-dark !border !border-[#06B6D4]/20 !rounded-lg !shadow-xl !overflow-hidden"
              nodeColor={(node) => {
                const status = node.data?.status;
                if (status === 'active') return '#06B6D4';
                if (status === 'inactive') return '#0EA5E9';
                return '#6c757d';
              }}
              nodeStrokeWidth={2}
              maskColor="rgba(0, 0, 0, 0.6)"
              pannable
              zoomable
            />
          )}
        </ReactFlow>

        {/* 工具栏按钮（覆盖在 ReactFlow 上） */}
        <div className="absolute top-2 right-2 flex items-center gap-2 z-10">
          <button
            onClick={() => setUseForceLayout(!useForceLayout)}
            className={clsx(
              'w-10 h-10 rounded-md transition-colors bg-card-dark/80 backdrop-blur-sm border flex items-center justify-center',
              useForceLayout
                ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                : 'border-[#06B6D4]/20 text-text-secondary hover:text-[#06B6D4]'
            )}
            title="Toggle Force Layout"
            aria-label="Toggle Force Layout"
          >
            <span className="material-symbols-outlined text-lg">account_tree</span>
          </button>
          <button
            onClick={() => setShowMiniMap(!showMiniMap)}
            className={clsx(
              'w-10 h-10 rounded-md transition-colors bg-card-dark/80 backdrop-blur-sm border flex items-center justify-center',
              showMiniMap
                ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                : 'border-[#06B6D4]/20 text-text-secondary hover:text-[#06B6D4]'
            )}
            title={showMiniMap ? "Hide MiniMap" : "Show MiniMap"}
            aria-label={showMiniMap ? "Hide MiniMap" : "Show MiniMap"}
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: showMiniMap ? "'FILL' 1" : "'FILL' 0" }}>
              map
            </span>
          </button>
        </div>

        {/* 右键菜单 */}
        {contextMenu && (
          <div
            className="fixed z-[60] bg-card-dark border border-[#06B6D4]/20 rounded-lg shadow-xl p-2 min-w-[160px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
            onClick={(e) => e.stopPropagation()}
          >
            {contextMenu.nodeId ? (
              <>
                <button
                  className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-[#06B6D4]/10 rounded-md flex items-center gap-2"
                  onClick={() => {
                    if (contextMenu.nodeId) handleSearchAndLocate(contextMenu.nodeId);
                    setContextMenu(null);
                  }}
                >
                  <span className="material-symbols-outlined text-base">center_focus_strong</span>
                  Locate Node
                </button>
                <button
                  className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-[#06B6D4]/10 rounded-md flex items-center gap-2"
                  onClick={() => {
                    if (contextMenu.nodeId) setSelectedNodeId(contextMenu.nodeId);
                    setContextMenu(null);
                  }}
                >
                  <span className="material-symbols-outlined text-base">info</span>
                  View Details
                </button>
              </>
            ) : (
              <button
                className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-[#06B6D4]/10 rounded-md flex items-center gap-2"
                onClick={() => {
                  if (reactFlowInstance) {
                    reactFlowInstance.fitView({ padding: 0.2, duration: 400 });
                  }
                  setContextMenu(null);
                }}
              >
                <span className="material-symbols-outlined text-base">fit_screen</span>
                Fit View
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

