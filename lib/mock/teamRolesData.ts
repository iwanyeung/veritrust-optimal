/**
 * Team Roles Management Mock 数据
 */

import {
  PermissionGroup,
  Role,
  Member,
  Permission,
  PermissionConflict,
} from '@/lib/types/team-roles';

// 通用权限列表
export const allPermissions: Permission[] = [
  // Applicants 权限
  { id: 'app_view', name: 'View Applicants', description: 'View all applicant information', category: 'applicants', action: 'view' },
  { id: 'app_review', name: 'Review Applicants', description: 'Review and process applicant documents', category: 'applicants', action: 'review' },
  { id: 'app_approve', name: 'Approve Applicants', description: 'Approve or reject applications', category: 'applicants', action: 'approve' },
  { id: 'app_create', name: 'Create Applications', description: 'Create new applications', category: 'applicants', action: 'create' },
  { id: 'app_edit', name: 'Edit Applications', description: 'Edit application information', category: 'applicants', action: 'edit' },
  
  // Documents 权限
  { id: 'doc_view', name: 'View Documents', description: 'View compliance documents', category: 'documents', action: 'view' },
  { id: 'doc_upload', name: 'Upload Documents', description: 'Upload documents', category: 'documents', action: 'create' },
  { id: 'doc_verify', name: 'Verify Documents', description: 'Verify document authenticity', category: 'documents', action: 'review' },
  { id: 'doc_delete', name: 'Delete Documents', description: 'Delete documents', category: 'documents', action: 'delete' },
  
  // Reports 权限
  { id: 'rep_view', name: 'View Reports', description: 'View compliance reports', category: 'reports', action: 'view' },
  { id: 'rep_export', name: 'Export Reports', description: 'Export reports', category: 'reports', action: 'view' },
  { id: 'rep_create', name: 'Create Reports', description: 'Create custom reports', category: 'reports', action: 'create' },
  
  // Team 权限
  { id: 'team_view', name: 'View Team', description: 'View team members', category: 'team', action: 'view' },
  { id: 'team_manage', name: 'Manage Team', description: 'Manage team members', category: 'team', action: 'edit' },
  { id: 'team_roles', name: 'Manage Roles', description: 'Manage roles and permissions', category: 'team', action: 'edit' },
  
  // Settings 权限
  { id: 'set_view', name: 'View Settings', description: 'View system settings', category: 'settings', action: 'view' },
  { id: 'set_edit', name: 'Edit Settings', description: 'Edit system settings', category: 'settings', action: 'edit' },
  
  // Workflow 权限
  { id: 'wf_view', name: 'View Workflows', description: 'View workflows', category: 'workflow', action: 'view' },
  { id: 'wf_create', name: 'Create Workflows', description: 'Create workflows', category: 'workflow', action: 'create' },
  { id: 'wf_edit', name: 'Edit Workflows', description: 'Edit workflows', category: 'workflow', action: 'edit' },
];

// 获取权限的辅助函数
export const getPermissionById = (id: string): Permission | undefined => {
  return allPermissions.find((p) => p.id === id);
};

// KYB 工作组角色
const kybJuniorAnalystRole: Role = {
  id: 'kyb_junior',
  name: 'Junior Analyst',
  level: 1,
  description: 'Junior analyst responsible for initial review and low-risk applications',
  memberCount: 3,
  permissions: [
    getPermissionById('app_view')!,
    getPermissionById('app_review')!,
    getPermissionById('doc_view')!,
  ],
  riskThresholds: {
    maxRiskLevel: 'low',
    maxAIScore: 10,
  },
  canApprove: true,
  canReview: true,
  canFinalApprove: false,
  createdAt: '2024-01-15T00:00:00Z',
};

const kybSeniorAnalystRole: Role = {
  id: 'kyb_senior',
  name: 'Senior Analyst',
  level: 2,
  description: 'Senior analyst responsible for secondary review and medium-low risk applications',
  memberCount: 2,
  permissions: [
    getPermissionById('app_view')!,
    getPermissionById('app_review')!,
    getPermissionById('app_approve')!,
    getPermissionById('doc_view')!,
    getPermissionById('doc_verify')!,
  ],
  riskThresholds: {
    maxRiskLevel: 'medium',
    maxAIScore: 60,
  },
  canApprove: true,
  canReview: true,
  canFinalApprove: false,
  createdAt: '2024-01-15T00:00:00Z',
};

const kybHeadRole: Role = {
  id: 'kyb_head',
  name: 'Head of KYB',
  level: 3,
  description: 'Head of KYB responsible for final review and all high-risk applications',
  memberCount: 1,
  permissions: [
    getPermissionById('app_view')!,
    getPermissionById('app_review')!,
    getPermissionById('app_approve')!,
    getPermissionById('app_create')!,
    getPermissionById('app_edit')!,
    getPermissionById('doc_view')!,
    getPermissionById('doc_verify')!,
    getPermissionById('rep_view')!,
    getPermissionById('rep_export')!,
    getPermissionById('team_view')!,
  ],
  riskThresholds: {
    maxRiskLevel: 'all',
    maxAIScore: null, // 无限制
  },
  canApprove: true,
  canReview: true,
  canFinalApprove: true,
  createdAt: '2024-01-10T00:00:00Z',
};

// KYB 工作组成员
const kybMembers: Member[] = [
  {
    id: 'member_kyb_1',
    name: 'Alex Johnson',
    email: 'alex.johnson@veritrust.com',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoyqgXKMI-xBlSVAwUjYdK7ldBcH-zcmAyhZgwVqGj2H9u9GBVLRHPl7sAmO1Og-sgSPlRMttR0o-O_IZ4hv82eQStw_46bz_RD95WP-yi03TpmgXEwHD2tkg9HNfwSMD9zVOHkDCRS_8v8kZB8e6ELhZnxmDnmSYeD86mpheaUFojR9pCfoRGCwM2MxmzM2u1s4j9uAlhbDvT9qAfdlSpF7slUAR9js_CoUDkflGYkuitwWOO0-2oFmmxbouGeKn0xMbVZYVTqdQ-',
    roleId: 'kyb_head',
    groupId: 'group_kyb',
    workload: 85,
    assignedTasks: [
      { id: 'task1', title: 'Review Q3 Financial Reports', priority: 'high', status: 'in_progress' },
      { id: 'task2', title: 'AML Transaction Monitoring', priority: 'medium', status: 'pending' },
    ],
    joinedAt: '2024-01-10T00:00:00Z',
  },
  {
    id: 'member_kyb_2',
    name: 'Sarah Williams',
    email: 'sarah.williams@veritrust.com',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdThuxJnm5EFxRqRlGhQ81fBmu9Yd67Kbu4MR3DOy8ni3-rQVwbGGpn5tudxJiCWyCaUT5yPpVjH9OI3MkjcjbXECDfFWwpFjdlITLqogQvdbRA-ZTtRxAkb2tP9gASeOlO0xlUz7SG2v4U4toJpwcOtiyRsoI6zSXMATDL3XOGjvQqDDfvhYIWpEsFhvE1zui5KwXeZwyiZtn7m49bFxF5dGzweq0AcF2sBUM573Eb1ynZZuWnynexMS7rjBM5cobpEs4X-cjYapQ',
    roleId: 'kyb_senior',
    groupId: 'group_kyb',
    workload: 55,
    assignedTasks: [
      { id: 'task_sarah_1', title: 'Review Medium Risk Applications', priority: 'medium', status: 'in_progress' },
      { id: 'task_sarah_2', title: 'Update Compliance Documentation', priority: 'low', status: 'pending' },
    ],
    joinedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 'member_kyb_3',
    name: 'Michael Davis',
    email: 'michael.davis@veritrust.com',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA1nquActN9JKgo--_hMplxkcAUvSgumvx9mzU_gmNBSsOPYDlsKMCv24TKiVP-ir7yMiwgjBQnWOs4ss_0T-S4z-1Y8C8XLduv9DEhUNht5RXpYO61lzd9pW5-z3RqQ_wMO5a_3loH-7CpiFt3y5NUAWMJULHIvZdYjYoArQSZjNgXWahbIp2Pp5xIoowWU-RxQKU-ydtvwOuzM5FTezVYQ-fTz63K-fnpT1YihYvavTGkxy-eQ4MqhJBD0e1Vq9QnT-PVunmRChkn',
    roleId: 'kyb_senior',
    groupId: 'group_kyb',
    workload: 95,
    assignedTasks: [
      { id: 'task3', title: 'Review Q3 Financial Reports', priority: 'high', status: 'in_progress' },
      { id: 'task4', title: 'AML Transaction Monitoring', priority: 'medium', status: 'pending' },
      { id: 'task5', title: 'Update KYC Profiles', priority: 'low', status: 'pending' },
    ],
    joinedAt: '2024-02-05T00:00:00Z',
  },
  {
    id: 'member_kyb_4',
    name: 'James Anderson',
    email: 'james.anderson@veritrust.com',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1aTt5UR-c8QVmDKY_X4EZF3q5lj4nonYKoYW3wvLasyl7FDy8vgiZt4TREiE_1EWWSrJ8qG99kDbDYPvnldc38kviSvhVpqSlzV08S8ZdGgdczyczf92NnF_1NjxY10_nt7FW_4gDgTuTHyIeRMWFlbTypnhNqYyw0b1IJj6SQafTGy-RkNKVH4sAeaezQ-isuuhgUac-t_OcNKui2Z0xAvHOT_DRMNDzN2ZLDLgVxaui94PS-TvyCV9agHRjArXphZfXA4DJKwrJ',
    roleId: 'kyb_junior',
    groupId: 'group_kyb',
    workload: 25,
    assignedTasks: [
      { id: 'task_james_1', title: 'Initial Review of Low Risk Cases', priority: 'low', status: 'pending' },
    ],
    joinedAt: '2024-03-01T00:00:00Z',
  },
];

// KYB 权限组
export const kybGroup: PermissionGroup = {
  id: 'group_kyb',
  name: 'KYB Work Group',
  description: 'Specialized work group responsible for customer onboarding review, including three levels: Junior Analyst, Senior Analyst, and Head of KYB',
  icon: 'verified_user',
  memberCount: kybMembers.length,
  roles: [kybJuniorAnalystRole, kybSeniorAnalystRole, kybHeadRole],
  status: 'active',
  createdAt: '2024-01-10T00:00:00Z',
};

// 其他权限组
const documentViewersGroup: PermissionGroup = {
  id: 'group_doc_viewers',
  name: 'Document Viewers',
  description: 'Can view and download compliance documents, but cannot edit or approve',
  icon: 'visibility',
  memberCount: 12,
  roles: [
    {
      id: 'role_doc_viewer',
      name: 'Document Viewer',
      level: 1,
      description: 'Read-only access to documents',
      memberCount: 12,
      permissions: [getPermissionById('doc_view')!],
      riskThresholds: { maxRiskLevel: 'low', maxAIScore: 0 },
      canApprove: false,
      canReview: false,
      canFinalApprove: false,
      createdAt: '2024-01-15T00:00:00Z',
    },
  ],
  status: 'active',
  createdAt: '2024-01-15T00:00:00Z',
};

const approvalManagersGroup: PermissionGroup = {
  id: 'group_approval_managers',
  name: 'Approval Managers',
  description: 'Can approve or reject documents and assign reviewers',
  icon: 'approval_delegation',
  memberCount: 5,
  roles: [
    {
      id: 'role_approval_manager',
      name: 'Approval Manager',
      level: 2,
      description: 'Approval management',
      memberCount: 5,
      permissions: [
        getPermissionById('app_view')!,
        getPermissionById('app_approve')!,
        getPermissionById('doc_view')!,
        getPermissionById('doc_verify')!,
        getPermissionById('team_view')!,
      ],
      riskThresholds: { maxRiskLevel: 'medium', maxAIScore: 60 },
      canApprove: true,
      canReview: true,
      canFinalApprove: false,
      createdAt: '2024-01-15T00:00:00Z',
    },
  ],
  status: 'active',
  createdAt: '2024-01-15T00:00:00Z',
};

const workflowCreatorsGroup: PermissionGroup = {
  id: 'group_workflow_creators',
  name: 'Workflow Creators',
  description: 'Can create and configure new compliance workflows and templates',
  icon: 'hub',
  memberCount: 8,
  roles: [
    {
      id: 'role_workflow_creator',
      name: 'Workflow Creator',
      level: 2,
      description: 'Workflow creator',
      memberCount: 8,
      permissions: [
        getPermissionById('wf_view')!,
        getPermissionById('wf_create')!,
        getPermissionById('wf_edit')!,
        getPermissionById('doc_view')!,
      ],
      riskThresholds: { maxRiskLevel: 'low', maxAIScore: 0 },
      canApprove: false,
      canReview: false,
      canFinalApprove: false,
      createdAt: '2024-01-15T00:00:00Z',
    },
  ],
  status: 'active',
  createdAt: '2024-01-15T00:00:00Z',
};

const systemAdminsGroup: PermissionGroup = {
  id: 'group_system_admins',
  name: 'System Administrators',
  description: 'Full access to all system settings, user management, and configurations',
  icon: 'admin_panel_settings',
  memberCount: 2,
  roles: [
    {
      id: 'role_system_admin',
      name: 'System Administrator',
      level: 3,
      description: 'System administrator',
      memberCount: 2,
      permissions: allPermissions, // 所有权限
      riskThresholds: { maxRiskLevel: 'all', maxAIScore: null },
      canApprove: true,
      canReview: true,
      canFinalApprove: true,
      createdAt: '2024-01-10T00:00:00Z',
    },
  ],
  status: 'active',
  createdAt: '2024-01-10T00:00:00Z',
};

// 所有权限组
export const allPermissionGroups: PermissionGroup[] = [
  kybGroup,
  documentViewersGroup,
  approvalManagersGroup,
  workflowCreatorsGroup,
  systemAdminsGroup,
];

// 所有成员（包含所有组的成员）
export const allMembers: Member[] = [
  ...kybMembers,
  // 可以添加其他组的成员
];

// 权限冲突示例
export const permissionConflicts: PermissionConflict[] = [
  {
    userId: 'member_conflict_1',
    userName: 'Olivia Rhye',
    conflictingGroups: ['group_doc_viewers', 'group_approval_managers'],
    message: 'User is in \'Document Viewers\' and \'Approval Managers\'.',
  },
];

// 辅助函数：根据ID获取权限组
export const getPermissionGroupById = (id: string): PermissionGroup | undefined => {
  return allPermissionGroups.find((g) => g.id === id);
};

// 辅助函数：根据ID获取角色
export const getRoleById = (roleId: string, groupId: string): Role | undefined => {
  const group = getPermissionGroupById(groupId);
  return group?.roles.find((r) => r.id === roleId);
};

// 辅助函数：根据ID获取成员
export const getMemberById = (id: string): Member | undefined => {
  return allMembers.find((m) => m.id === id);
};

// 辅助函数：获取权限组的所有成员
export const getMembersByGroupId = (groupId: string): Member[] => {
  return allMembers.filter((m) => m.groupId === groupId);
};

// 辅助函数：获取角色的所有成员
export const getMembersByRoleId = (roleId: string, groupId: string): Member[] => {
  return allMembers.filter((m) => m.roleId === roleId && m.groupId === groupId);
};

