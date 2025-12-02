/**
 * Team Roles Management 类型定义
 */

export type RiskLevel = 'low' | 'medium' | 'high';
export type PermissionCategory = 'applicants' | 'documents' | 'reports' | 'settings' | 'team' | 'workflow';
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'review';
export type GroupStatus = 'active' | 'inactive';

/**
 * 权限定义
 */
export interface Permission {
  id: string;
  name: string;
  description: string;
  category: PermissionCategory;
  action: PermissionAction;
}

/**
 * 任务定义
 */
export interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  dueDate?: string;
}

/**
 * 成员定义
 */
export interface Member {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  roleId: string;
  groupId: string;
  workload: number; // 工作负载百分比 0-100
  assignedTasks: Task[];
  joinedAt: string;
}

/**
 * 角色定义
 */
export interface Role {
  id: string;
  name: string; // 例如: "Junior Analyst", "Senior Analyst", "Head of KYB"
  level: number; // 层级：1=Junior, 2=Senior, 3=Head
  description: string;
  memberCount: number;
  permissions: Permission[];
  riskThresholds: {
    maxRiskLevel: RiskLevel | 'all'; // 'all' 表示可以处理所有风险等级
    maxAIScore: number | null; // null 表示无限制
  };
  canApprove: boolean;
  canReview: boolean;
  canFinalApprove: boolean;
  createdAt: string;
}

/**
 * 权限组定义
 */
export interface PermissionGroup {
  id: string;
  name: string; // 例如: "KYB工作组"
  description: string;
  icon: string; // Material Symbols 图标名称
  memberCount: number;
  roles: Role[]; // 包含的角色
  status: GroupStatus;
  createdAt: string;
}

/**
 * 权限冲突定义
 */
export interface PermissionConflict {
  userId: string;
  userName: string;
  conflictingGroups: string[]; // 冲突的权限组ID列表
  message: string;
}

/**
 * 工作负载状态
 */
export type WorkloadStatus = 'underutilized' | 'optimal' | 'overloaded';

/**
 * 组织架构节点（用于组织架构图）
 */
export interface OrgChartNode {
  id: string;
  type: 'group' | 'role' | 'member';
  name: string;
  data: PermissionGroup | Role | Member;
  children?: OrgChartNode[];
  position?: { x: number; y: number };
}

