import { Node, Edge } from 'reactflow';

// 节点类型枚举
export enum NodeType {
  // Verification Nodes
  JURISDICTION_SELECTION = 'jurisdiction-selection',
  DOCUMENT_COLLECTION = 'document-collection',
  UBO_IDENTIFICATION = 'ubo-identification',
  OWNERSHIP_STRUCTURE_CONFIRMATION = 'ownership-structure-confirmation',
  
  // AI Processing
  BUSINESS_PROFILE_ANALYSIS = 'business-profile-analysis',
  AI_RISK_SCORING = 'ai-risk-scoring',
  
  // Human Review
  DUE_DILIGENCE_QUESTIONNAIRE = 'due-diligence-questionnaire',
  MANUAL_REVIEW = 'manual-review',
  ENHANCED_DUE_DILIGENCE = 'enhanced-due-diligence',
  
  // Actions
  CONTRACT_GENERATION = 'contract-generation',
  E_SIGNATURE = 'e-signature',
  
  // Integrations
  TRUSTNET_ENROLLMENT = 'trustnet-enrollment',
  WEBHOOK = 'webhook',
}

// 节点分类
export enum NodeCategory {
  VERIFICATION = 'verification',
  AI_PROCESSING = 'ai-processing',
  HUMAN_REVIEW = 'human-review',
  ACTIONS = 'actions',
  INTEGRATIONS = 'integrations',
}

// 节点状态标签
export enum NodeStatus {
  AUTOMATED = 'Automated',
  AI_POWERED = 'AI-Powered',
  REAL_TIME = 'Real-time',
}

// 节点配置
export interface NodeConfig {
  riskThresholds?: {
    low: number;
    medium: number;
    high: number;
  };
  escalationRules?: EscalationRule[];
  dataSources?: string[];
  [key: string]: any;
}

// 升级规则
export interface EscalationRule {
  condition: string;
  action: string;
}

// 工作流节点数据
export interface WorkflowNodeData {
  type: NodeType;
  label: string;
  icon: string;
  status: NodeStatus;
  description?: string;
  config?: NodeConfig;
  category: NodeCategory;
}

// 自定义节点类型（扩展 React Flow Node）
export type WorkflowNode = Node<WorkflowNodeData>;

// 工作流边类型
export type WorkflowEdge = Edge;

// 工作流定义
export interface Workflow {
  id: string;
  name: string;
  description?: string;
  template?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt?: string;
  updatedAt?: string;
}

// 节点模板定义（用于节点面板）
export interface NodeTemplate {
  type: NodeType;
  label: string;
  icon: string;
  status: NodeStatus;
  description: string;
  category: NodeCategory;
  defaultConfig?: NodeConfig;
}

// 模板类型
export enum WorkflowTemplate {
  WEB3_STANDARD = 'Web3 Standard',
  BANKING_BASIC = 'Banking Basic',
  CUSTOM = 'Custom',
}

