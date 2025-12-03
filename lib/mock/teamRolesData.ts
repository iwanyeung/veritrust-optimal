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
    avatar: 'https://i.pravatar.cc/150?img=12',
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
    avatar: 'https://i.pravatar.cc/150?img=5',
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
    avatar: 'https://i.pravatar.cc/150?img=13',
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
    avatar: 'https://i.pravatar.cc/150?img=14',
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

// Document Viewers 工作组角色
const docViewerRole: Role = {
  id: 'role_doc_viewer',
  name: 'Document Viewer',
  level: 1,
  description: 'Read-only access to view and download compliance documents',
  memberCount: 4,
  permissions: [
    getPermissionById('doc_view')!,
    getPermissionById('rep_view')!,
  ],
  riskThresholds: { maxRiskLevel: 'low', maxAIScore: 0 },
  canApprove: false,
  canReview: false,
  canFinalApprove: false,
  createdAt: '2024-01-15T00:00:00Z',
};

// Document Viewers 组成员
const docViewerMembers: Member[] = [
  {
    id: 'member_doc_1',
    name: 'Emma Thompson',
    email: 'emma.thompson@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=1',
    roleId: 'role_doc_viewer',
    groupId: 'group_doc_viewers',
    workload: 40,
    assignedTasks: [
      { id: 'task_doc_1', title: 'Review Q4 Compliance Documents', priority: 'medium', status: 'in_progress' },
    ],
    joinedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'member_doc_2',
    name: 'Christopher Lee',
    email: 'christopher.lee@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=15',
    roleId: 'role_doc_viewer',
    groupId: 'group_doc_viewers',
    workload: 35,
    assignedTasks: [],
    joinedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 'member_doc_3',
    name: 'Rachel Green',
    email: 'rachel.green@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=9',
    roleId: 'role_doc_viewer',
    groupId: 'group_doc_viewers',
    workload: 50,
    assignedTasks: [
      { id: 'task_doc_2', title: 'Archive Old Documents', priority: 'low', status: 'pending' },
    ],
    joinedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 'member_doc_4',
    name: 'Daniel White',
    email: 'daniel.white@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=16',
    roleId: 'role_doc_viewer',
    groupId: 'group_doc_viewers',
    workload: 30,
    assignedTasks: [],
    joinedAt: '2024-02-10T00:00:00Z',
  },
];

// Document Viewers 权限组
const documentViewersGroup: PermissionGroup = {
  id: 'group_doc_viewers',
  name: 'Document Viewers',
  description: 'Can view and download compliance documents, but cannot edit or approve',
  icon: 'visibility',
  memberCount: docViewerMembers.length,
  roles: [docViewerRole],
  status: 'active',
  createdAt: '2024-01-15T00:00:00Z',
};

// Approval Managers 工作组角色
const approvalManagerRole: Role = {
  id: 'role_approval_manager',
  name: 'Approval Manager',
  level: 2,
  description: 'Can approve or reject documents and assign reviewers',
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
};

// Approval Managers 组成员
const approvalManagerMembers: Member[] = [
  {
    id: 'member_approval_1',
    name: 'Thomas Anderson',
    email: 'thomas.anderson@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=17',
    roleId: 'role_approval_manager',
    groupId: 'group_approval_managers',
    workload: 70,
    assignedTasks: [
      { id: 'task_approval_1', title: 'Review Pending Approvals', priority: 'high', status: 'in_progress' },
      { id: 'task_approval_2', title: 'Assign Reviewers for Q4 Applications', priority: 'medium', status: 'pending' },
    ],
    joinedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'member_approval_2',
    name: 'Patricia Martinez',
    email: 'patricia.martinez@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=10',
    roleId: 'role_approval_manager',
    groupId: 'group_approval_managers',
    workload: 65,
    assignedTasks: [
      { id: 'task_approval_3', title: 'Approve Medium Risk Documents', priority: 'medium', status: 'in_progress' },
    ],
    joinedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 'member_approval_3',
    name: 'Kevin Johnson',
    email: 'kevin.johnson@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=18',
    roleId: 'role_approval_manager',
    groupId: 'group_approval_managers',
    workload: 60,
    assignedTasks: [],
    joinedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 'member_approval_4',
    name: 'Amanda Lewis',
    email: 'amanda.lewis@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=47',
    roleId: 'role_approval_manager',
    groupId: 'group_approval_managers',
    workload: 55,
    assignedTasks: [
      { id: 'task_approval_4', title: 'Review Document Verification Requests', priority: 'low', status: 'pending' },
    ],
    joinedAt: '2024-02-10T00:00:00Z',
  },
  {
    id: 'member_approval_5',
    name: 'Brian Walker',
    email: 'brian.walker@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=33',
    roleId: 'role_approval_manager',
    groupId: 'group_approval_managers',
    workload: 50,
    assignedTasks: [],
    joinedAt: '2024-02-15T00:00:00Z',
  },
];

// Approval Managers 权限组
const approvalManagersGroup: PermissionGroup = {
  id: 'group_approval_managers',
  name: 'Approval Managers',
  description: 'Can approve or reject documents and assign reviewers',
  icon: 'approval_delegation',
  memberCount: approvalManagerMembers.length,
  roles: [approvalManagerRole],
  status: 'active',
  createdAt: '2024-01-15T00:00:00Z',
};

// Workflow Creators 工作组角色
const workflowCreatorRole: Role = {
  id: 'role_workflow_creator',
  name: 'Workflow Creator',
  level: 2,
  description: 'Can create and configure new compliance workflows and templates',
  memberCount: 4,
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
};

// Workflow Creators 组成员
const workflowCreatorMembers: Member[] = [
  {
    id: 'member_workflow_1',
    name: 'Jessica Adams',
    email: 'jessica.adams@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=11',
    roleId: 'role_workflow_creator',
    groupId: 'group_workflow_creators',
    workload: 75,
    assignedTasks: [
      { id: 'task_workflow_1', title: 'Design New Compliance Workflow', priority: 'high', status: 'in_progress' },
      { id: 'task_workflow_2', title: 'Update Workflow Templates', priority: 'medium', status: 'pending' },
    ],
    joinedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'member_workflow_2',
    name: 'Steven Roberts',
    email: 'steven.roberts@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=19',
    roleId: 'role_workflow_creator',
    groupId: 'group_workflow_creators',
    workload: 70,
    assignedTasks: [
      { id: 'task_workflow_3', title: 'Configure Automated Workflow Rules', priority: 'high', status: 'in_progress' },
    ],
    joinedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 'member_workflow_3',
    name: 'Nicole Young',
    email: 'nicole.young@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=20',
    roleId: 'role_workflow_creator',
    groupId: 'group_workflow_creators',
    workload: 65,
    assignedTasks: [],
    joinedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 'member_workflow_4',
    name: 'Mark Thompson',
    email: 'mark.thompson@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=21',
    roleId: 'role_workflow_creator',
    groupId: 'group_workflow_creators',
    workload: 60,
    assignedTasks: [
      { id: 'task_workflow_4', title: 'Create Workflow Documentation', priority: 'low', status: 'pending' },
    ],
    joinedAt: '2024-02-10T00:00:00Z',
  },
];

// Workflow Creators 权限组
const workflowCreatorsGroup: PermissionGroup = {
  id: 'group_workflow_creators',
  name: 'Workflow Creators',
  description: 'Can create and configure new compliance workflows and templates',
  icon: 'hub',
  memberCount: workflowCreatorMembers.length,
  roles: [workflowCreatorRole],
  status: 'active',
  createdAt: '2024-01-15T00:00:00Z',
};

// System Administrators 工作组角色
const systemAdminRole: Role = {
  id: 'role_system_admin',
  name: 'System Administrator',
  level: 3,
  description: 'Full access to all system settings, user management, and configurations',
  memberCount: 2,
  permissions: allPermissions, // 所有权限
  riskThresholds: { maxRiskLevel: 'all', maxAIScore: null },
  canApprove: true,
  canReview: true,
  canFinalApprove: true,
  createdAt: '2024-01-10T00:00:00Z',
};

// System Administrators 组成员
const systemAdminMembers: Member[] = [
  {
    id: 'member_admin_1',
    name: 'Robert Smith',
    email: 'robert.smith@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=26',
    roleId: 'role_system_admin',
    groupId: 'group_system_admins',
    workload: 80,
    assignedTasks: [
      { id: 'task_admin_1', title: 'System Security Audit', priority: 'high', status: 'in_progress' },
      { id: 'task_admin_2', title: 'Update System Configuration', priority: 'high', status: 'pending' },
      { id: 'task_admin_3', title: 'Review User Access Permissions', priority: 'medium', status: 'pending' },
    ],
    joinedAt: '2024-01-10T00:00:00Z',
  },
  {
    id: 'member_admin_2',
    name: 'Jennifer Taylor',
    email: 'jennifer.taylor@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=27',
    roleId: 'role_system_admin',
    groupId: 'group_system_admins',
    workload: 75,
    assignedTasks: [
      { id: 'task_admin_4', title: 'Manage User Accounts', priority: 'high', status: 'in_progress' },
      { id: 'task_admin_5', title: 'Backup System Data', priority: 'medium', status: 'pending' },
    ],
    joinedAt: '2024-01-10T00:00:00Z',
  },
];

// System Administrators 权限组
const systemAdminsGroup: PermissionGroup = {
  id: 'group_system_admins',
  name: 'System Administrators',
  description: 'Full access to all system settings, user management, and configurations',
  icon: 'admin_panel_settings',
  memberCount: systemAdminMembers.length,
  roles: [systemAdminRole],
  status: 'active',
  createdAt: '2024-01-10T00:00:00Z',
};

// External Onboarding 工作组角色
const externalJuniorRole: Role = {
  id: 'external_junior',
  name: 'Junior Onboarding Specialist',
  level: 1,
  description: 'Junior specialist responsible for initial external account opening review',
  memberCount: 2,
  permissions: [
    getPermissionById('app_view')!,
    getPermissionById('app_review')!,
    getPermissionById('doc_view')!,
  ],
  riskThresholds: {
    maxRiskLevel: 'low',
    maxAIScore: 15,
  },
  canApprove: true,
  canReview: true,
  canFinalApprove: false,
  createdAt: '2024-02-01T00:00:00Z',
};

const externalSeniorRole: Role = {
  id: 'external_senior',
  name: 'Senior Onboarding Specialist',
  level: 2,
  description: 'Senior specialist responsible for secondary review and medium-risk external accounts',
  memberCount: 2,
  permissions: [
    getPermissionById('app_view')!,
    getPermissionById('app_review')!,
    getPermissionById('app_approve')!,
    getPermissionById('app_edit')!,
    getPermissionById('doc_view')!,
    getPermissionById('doc_verify')!,
  ],
  riskThresholds: {
    maxRiskLevel: 'medium',
    maxAIScore: 65,
  },
  canApprove: true,
  canReview: true,
  canFinalApprove: false,
  createdAt: '2024-02-01T00:00:00Z',
};

const externalHeadRole: Role = {
  id: 'external_head',
  name: 'Head of External Onboarding',
  level: 3,
  description: 'Head responsible for final review and all high-risk external account openings',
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
    maxAIScore: null, // Unlimited
  },
  canApprove: true,
  canReview: true,
  canFinalApprove: true,
  createdAt: '2024-02-01T00:00:00Z',
};

// External Onboarding 组成员
const externalMembers: Member[] = [
  {
    id: 'member_external_1',
    name: 'Emily Thompson',
    email: 'emily.thompson@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=2',
    roleId: 'external_head',
    groupId: 'group_external',
    workload: 75,
    assignedTasks: [
      { id: 'task_ext_1', title: 'Review High-Risk External Accounts', priority: 'high', status: 'in_progress' },
      { id: 'task_ext_2', title: 'Approve Q4 External Onboarding', priority: 'medium', status: 'pending' },
    ],
    joinedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 'member_external_2',
    name: 'David Martinez',
    email: 'david.martinez@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=22',
    roleId: 'external_senior',
    groupId: 'group_external',
    workload: 60,
    assignedTasks: [
      { id: 'task_ext_3', title: 'Review Medium Risk External Applications', priority: 'medium', status: 'in_progress' },
    ],
    joinedAt: '2024-02-10T00:00:00Z',
  },
  {
    id: 'member_external_3',
    name: 'Lisa Chen',
    email: 'lisa.chen@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=23',
    roleId: 'external_senior',
    groupId: 'group_external',
    workload: 45,
    assignedTasks: [],
    joinedAt: '2024-02-15T00:00:00Z',
  },
  {
    id: 'member_external_4',
    name: 'Robert Wilson',
    email: 'robert.wilson@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=24',
    roleId: 'external_junior',
    groupId: 'group_external',
    workload: 35,
    assignedTasks: [
      { id: 'task_ext_4', title: 'Initial Review of Low Risk External Accounts', priority: 'low', status: 'pending' },
    ],
    joinedAt: '2024-03-01T00:00:00Z',
  },
  {
    id: 'member_external_5',
    name: 'Jennifer Brown',
    email: 'jennifer.brown@veritrust.com',
    avatar: 'https://i.pravatar.cc/150?img=25',
    roleId: 'external_junior',
    groupId: 'group_external',
    workload: 30,
    assignedTasks: [],
    joinedAt: '2024-03-05T00:00:00Z',
  },
];

// External Onboarding 权限组
export const externalOnboardingGroup: PermissionGroup = {
  id: 'group_external',
  name: 'External Onboarding',
  description: 'Work group responsible for external account opening, including three levels: Junior Onboarding Specialist, Senior Onboarding Specialist, and Head of External Onboarding',
  icon: 'account_circle',
  memberCount: externalMembers.length,
  roles: [externalJuniorRole, externalSeniorRole, externalHeadRole],
  status: 'active',
  createdAt: '2024-02-01T00:00:00Z',
};

// 所有权限组
export const allPermissionGroups: PermissionGroup[] = [
  kybGroup,
  externalOnboardingGroup,
  documentViewersGroup,
  approvalManagersGroup,
  workflowCreatorsGroup,
  systemAdminsGroup,
];

// 所有成员（包含所有组的成员）
export const allMembers: Member[] = [
  ...kybMembers,
  ...externalMembers,
  ...docViewerMembers,
  ...approvalManagerMembers,
  ...workflowCreatorMembers,
  ...systemAdminMembers,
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

