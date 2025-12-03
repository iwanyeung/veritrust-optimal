import { Node, Position, Edge } from 'reactflow';
import { 
  NodeType, 
  NodeCategory, 
  NodeStatus, 
  NodeTemplate, 
  WorkflowNodeData,
  WorkflowNode 
} from '@/types/workflow';

// 节点图标映射（与 NodePalette 保持一致）
export const NODE_ICONS: Record<NodeType, string> = {
  // Verification Nodes
  [NodeType.JURISDICTION_SELECTION]: 'public',
  [NodeType.DOCUMENT_COLLECTION]: 'description',
  [NodeType.UBO_IDENTIFICATION]: 'groups',
  [NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION]: 'verified',
  
  // AI Processing
  [NodeType.BUSINESS_PROFILE_ANALYSIS]: 'analytics',
  [NodeType.AI_RISK_SCORING]: 'speed',
  
  // Human Review
  [NodeType.DUE_DILIGENCE_QUESTIONNAIRE]: 'quiz',
  [NodeType.MANUAL_REVIEW]: 'person_search',
  [NodeType.ENHANCED_DUE_DILIGENCE]: 'security',
  
  // Actions
  [NodeType.CONTRACT_GENERATION]: 'article',
  [NodeType.E_SIGNATURE]: 'draw',
  
  // Integrations
  [NodeType.TRUSTNET_ENROLLMENT]: 'hub',
  [NodeType.WEBHOOK]: 'webhook',
};

// 节点模板数据
export const NODE_TEMPLATES: NodeTemplate[] = [
  // Verification Nodes
  {
    type: NodeType.JURISDICTION_SELECTION,
    label: 'Jurisdiction Selection',
    icon: NODE_ICONS[NodeType.JURISDICTION_SELECTION],
    status: NodeStatus.AUTOMATED,
    description: 'Selects the jurisdiction for compliance requirements.',
    category: NodeCategory.VERIFICATION,
  },
  {
    type: NodeType.DOCUMENT_COLLECTION,
    label: 'Document Collection',
    icon: NODE_ICONS[NodeType.DOCUMENT_COLLECTION],
    status: NodeStatus.AUTOMATED,
    description: 'Collects corporate documents & ID proofs.',
    category: NodeCategory.VERIFICATION,
  },
  {
    type: NodeType.UBO_IDENTIFICATION,
    label: 'UBO Identification',
    icon: NODE_ICONS[NodeType.UBO_IDENTIFICATION],
    status: NodeStatus.AUTOMATED,
    description: 'Identifies Ultimate Beneficial Owners via API.',
    category: NodeCategory.VERIFICATION,
  },
  {
    type: NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION,
    label: 'Ownership Structure Confirmation',
    icon: NODE_ICONS[NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION],
    status: NodeStatus.AUTOMATED,
    description: 'Confirms and validates the ownership structure.',
    category: NodeCategory.VERIFICATION,
  },
  
  // AI Processing
  {
    type: NodeType.BUSINESS_PROFILE_ANALYSIS,
    label: 'Business Profile Analysis',
    icon: NODE_ICONS[NodeType.BUSINESS_PROFILE_ANALYSIS],
    status: NodeStatus.AI_POWERED,
    description: 'AI-driven analysis of business legitimacy.',
    category: NodeCategory.AI_PROCESSING,
  },
  {
    type: NodeType.AI_RISK_SCORING,
    label: 'AI Risk Scoring',
    icon: NODE_ICONS[NodeType.AI_RISK_SCORING],
    status: NodeStatus.REAL_TIME,
    description: 'Real-time AI risk assessment and scoring.',
    category: NodeCategory.AI_PROCESSING,
    defaultConfig: {
      riskThresholds: {
        low: 30,
        medium: 70,
        high: 100,
      },
      escalationRules: [
        {
          condition: 'Risk Score > 70',
          action: 'Assign to Enhanced Due Diligence',
        },
      ],
    },
  },
  
  // Human Review
  {
    type: NodeType.DUE_DILIGENCE_QUESTIONNAIRE,
    label: 'Due Diligence Questionnaire',
    icon: NODE_ICONS[NodeType.DUE_DILIGENCE_QUESTIONNAIRE],
    status: NodeStatus.AUTOMATED,
    description: 'Automated questionnaire for due diligence.',
    category: NodeCategory.HUMAN_REVIEW,
  },
  {
    type: NodeType.MANUAL_REVIEW,
    label: 'Manual Review',
    icon: NODE_ICONS[NodeType.MANUAL_REVIEW],
    status: NodeStatus.AUTOMATED,
    description: 'Manual review by compliance officer.',
    category: NodeCategory.HUMAN_REVIEW,
  },
  {
    type: NodeType.ENHANCED_DUE_DILIGENCE,
    label: 'Enhanced Due Diligence',
    icon: NODE_ICONS[NodeType.ENHANCED_DUE_DILIGENCE],
    status: NodeStatus.AUTOMATED,
    description: 'Enhanced due diligence for high-risk cases.',
    category: NodeCategory.HUMAN_REVIEW,
  },
  
  // Actions
  {
    type: NodeType.CONTRACT_GENERATION,
    label: 'Contract Generation',
    icon: NODE_ICONS[NodeType.CONTRACT_GENERATION],
    status: NodeStatus.AUTOMATED,
    description: 'Automated contract generation.',
    category: NodeCategory.ACTIONS,
  },
  {
    type: NodeType.E_SIGNATURE,
    label: 'e-Signature',
    icon: NODE_ICONS[NodeType.E_SIGNATURE],
    status: NodeStatus.AUTOMATED,
    description: 'Electronic signature collection.',
    category: NodeCategory.ACTIONS,
  },
  
  // Integrations
  {
    type: NodeType.TRUSTNET_ENROLLMENT,
    label: 'TrustNet Enrollment',
    icon: NODE_ICONS[NodeType.TRUSTNET_ENROLLMENT],
    status: NodeStatus.AUTOMATED,
    description: 'Enroll in TrustNet network.',
    category: NodeCategory.INTEGRATIONS,
  },
  {
    type: NodeType.WEBHOOK,
    label: 'Webhook',
    icon: NODE_ICONS[NodeType.WEBHOOK],
    status: NodeStatus.AUTOMATED,
    description: 'Trigger webhook integration.',
    category: NodeCategory.INTEGRATIONS,
  },
];

// 根据分类获取节点模板
export function getNodeTemplatesByCategory(category: NodeCategory): NodeTemplate[] {
  return NODE_TEMPLATES.filter(template => template.category === category);
}

// 根据类型获取节点模板
export function getNodeTemplateByType(type: NodeType): NodeTemplate | undefined {
  return NODE_TEMPLATES.find(template => template.type === type);
}

// 创建新节点
export function createNodeFromTemplate(
  template: NodeTemplate,
  position: { x: number; y: number }
): WorkflowNode {
  const id = `${template.type}-${Date.now()}`;
  
  return {
    id,
    type: 'workflow-node',
    position,
    data: {
      type: template.type,
      label: template.label,
      icon: template.icon,
      status: template.status,
      description: template.description,
      config: template.defaultConfig || {},
      category: template.category,
    },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  };
}

// 验证工作流
export function validateWorkflow(nodes: WorkflowNode[], edges: any[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // 检查是否有节点
  if (nodes.length === 0) {
    errors.push('Workflow must have at least one node');
  }
  
  // 检查是否有孤立节点（没有连接的节点）
  const connectedNodeIds = new Set<string>();
  edges.forEach(edge => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });
  
  const isolatedNodes = nodes.filter(node => !connectedNodeIds.has(node.id));
  if (isolatedNodes.length > 1) {
    errors.push(`Found ${isolatedNodes.length} isolated nodes`);
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

// 序列化工作流
export function serializeWorkflow(nodes: WorkflowNode[], edges: any[]): string {
  return JSON.stringify({ nodes, edges }, null, 2);
}

// 反序列化工作流
export function deserializeWorkflow(data: string): { nodes: WorkflowNode[]; edges: any[] } {
  const parsed = JSON.parse(data);
  return {
    nodes: parsed.nodes || [],
    edges: parsed.edges || [],
  };
}

// 创建默认的 Web3 Standard 工作流
export function createDefaultWeb3Workflow(): { nodes: WorkflowNode[]; edges: Edge[] } {
  // 网格对齐参数 - 使用 24px 的倍数便于对齐
  const gridUnit = 24; // 基础网格单位
  const nodeWidth = 176; // w-44 = 176px
  const horizontalSpacing = gridUnit * 12; // 300px 水平间距
  const verticalSpacing = gridUnit * 12; // 300px 垂直间距
  const startX = gridUnit * 6; // 起始 X 位置
  const startY = gridUnit * 4; // 起始 Y 位置
  
  // 定义节点位置（基于网格对齐，确保所有坐标都是 24px 的倍数）
  const nodePositions: Record<string, { x: number; y: number }> = {
    [NodeType.JURISDICTION_SELECTION]: { 
      x: startX, 
      y: startY 
    },
    [NodeType.DOCUMENT_COLLECTION]: { 
      x: startX, 
      y: startY + verticalSpacing 
    },
    [NodeType.BUSINESS_PROFILE_ANALYSIS]: { 
      x: startX + horizontalSpacing, 
      y: startY + verticalSpacing 
    },
    [NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION]: { 
      x: startX, 
      y: startY + verticalSpacing * 2 
    },
    [NodeType.UBO_IDENTIFICATION]: { 
      x: startX + horizontalSpacing, 
      y: startY + verticalSpacing * 2 
    },
    [NodeType.DUE_DILIGENCE_QUESTIONNAIRE]: { 
      x: startX, 
      y: startY + verticalSpacing * 3 
    },
    [NodeType.CONTRACT_GENERATION]: { 
      x: startX, 
      y: startY + verticalSpacing * 4 
    },
    [NodeType.E_SIGNATURE]: { 
      x: startX + horizontalSpacing, 
      y: startY + verticalSpacing * 4 
    },
    [NodeType.TRUSTNET_ENROLLMENT]: { 
      x: startX + horizontalSpacing, 
      y: startY + verticalSpacing * 5 
    },
  };

  // 定义连接关系（根据截图和用户指定的步骤顺序）
  // 连接流程：
  // 1. Jurisdiction Selection → Document Collection (向下)
  // 2. Document Collection → Business Profile Analysis (向右，并行分支)
  // 3. Business Profile Analysis → UBO Identification (向下)
  // 4. Ownership Structure Confirmation → UBO Identification (向右，合并)
  // 5. Ownership Structure Confirmation → Due Diligence Questionnaire (向下)
  // 6. Due Diligence Questionnaire → Contract Generation (向下)
  // 7. Contract Generation → e-Signature (向右)
  // 8. e-Signature → TrustNet Enrollment (向下)
  // 注意：已删除以下连接：
  // - Document Collection → Ownership Structure Confirmation
  // - UBO Identification → Due Diligence Questionnaire
  const connections: Array<{ from: NodeType; to: NodeType; sourceHandle?: string; targetHandle?: string }> = [
    // 步骤 1: Jurisdiction Selection → Document Collection
    { from: NodeType.JURISDICTION_SELECTION, to: NodeType.DOCUMENT_COLLECTION, sourceHandle: 'bottom-source', targetHandle: 'top-target' },
    
    // 步骤 2: Document Collection → Business Profile Analysis (并行分支)
    { from: NodeType.DOCUMENT_COLLECTION, to: NodeType.BUSINESS_PROFILE_ANALYSIS, sourceHandle: 'right-source', targetHandle: 'left-target' },
    
    // 已删除：Document Collection → Ownership Structure Confirmation
    
    // 步骤 3: Business Profile Analysis → UBO Identification
    { from: NodeType.BUSINESS_PROFILE_ANALYSIS, to: NodeType.UBO_IDENTIFICATION, sourceHandle: 'bottom-source', targetHandle: 'top-target' },
    
    // 步骤 4: Ownership Structure Confirmation → UBO Identification (合并)
    { from: NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION, to: NodeType.UBO_IDENTIFICATION, sourceHandle: 'right-source', targetHandle: 'left-target' },
    
    // 步骤 5: Ownership Structure Confirmation → Due Diligence Questionnaire
    { from: NodeType.OWNERSHIP_STRUCTURE_CONFIRMATION, to: NodeType.DUE_DILIGENCE_QUESTIONNAIRE, sourceHandle: 'bottom-source', targetHandle: 'top-target' },
    
    // 已删除：UBO Identification → Due Diligence Questionnaire
    
    // 步骤 6: Due Diligence Questionnaire → Contract Generation
    { from: NodeType.DUE_DILIGENCE_QUESTIONNAIRE, to: NodeType.CONTRACT_GENERATION, sourceHandle: 'bottom-source', targetHandle: 'top-target' },
    
    // 步骤 7: Contract Generation → e-Signature
    { from: NodeType.CONTRACT_GENERATION, to: NodeType.E_SIGNATURE, sourceHandle: 'right-source', targetHandle: 'left-target' },
    
    // 步骤 8: e-Signature → TrustNet Enrollment
    { from: NodeType.E_SIGNATURE, to: NodeType.TRUSTNET_ENROLLMENT, sourceHandle: 'bottom-source', targetHandle: 'top-target' },
  ];

  // 创建节点
  const nodes: WorkflowNode[] = [];
  const nodeMap = new Map<NodeType, WorkflowNode>();

  Object.entries(nodePositions).forEach(([nodeType, position]) => {
    const template = getNodeTemplateByType(nodeType as NodeType);
    if (!template) {
      throw new Error(`Template not found for node type: ${nodeType}`);
    }

    const node: WorkflowNode = {
      id: `web3-${nodeType}`,
      type: 'workflow-node',
      position: {
        // 对齐到网格：确保 x 和 y 都是 24px 的倍数
        x: Math.round((position.x - nodeWidth / 2) / 24) * 24,
        y: Math.round(position.y / 24) * 24,
      },
      data: {
        type: template.type,
        label: template.label,
        icon: template.icon,
        status: template.status,
        description: template.description,
        config: template.defaultConfig || {},
        category: template.category,
      },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    };

    nodes.push(node);
    nodeMap.set(nodeType as NodeType, node);
  });

  // 创建连接边 - 使用直线连接
  const edges: Edge[] = connections.map((conn, index) => {
    const sourceNode = nodeMap.get(conn.from);
    const targetNode = nodeMap.get(conn.to);
    
    if (!sourceNode || !targetNode) {
      throw new Error(`Node not found for connection: ${conn.from} -> ${conn.to}`);
    }

    return {
      id: `edge-${sourceNode.id}-${targetNode.id}-${index}`,
      source: sourceNode.id,
      target: targetNode.id,
      sourceHandle: conn.sourceHandle,
      targetHandle: conn.targetHandle,
      type: 'straight', // 使用直线连接，更容易对齐
      animated: false,
      style: { stroke: '#00FF85', strokeWidth: 2 },
        markerEnd: {
          type: 'arrowclosed' as any,
          color: '#00FF85',
        }, // 添加箭头标记（React Flow 会自动处理箭头）
    };
  });

  return { nodes, edges };
}

