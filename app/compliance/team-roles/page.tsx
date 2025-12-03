'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PermissionGroup, Role, Member, PermissionConflict } from '@/lib/types/team-roles';
import { allPermissionGroups, permissionConflicts, getMembersByGroupId, allMembers } from '@/lib/mock/teamRolesData';
import { PermissionGroupList } from '@/components/compliance/PermissionGroupList';
import { OrgChart } from '@/components/compliance/OrgChart';
import { WorkloadOverview } from '@/components/compliance/WorkloadOverview';
import { PermissionPreviewPanel } from '@/components/compliance/PermissionPreviewPanel';
import { RoleConfigModal } from '@/components/compliance/RoleConfigModal';
import { MemberManagementModal } from '@/components/compliance/MemberManagementModal';

type TabType = 'team-members' | 'roles' | 'activity-log';

interface Activity {
  id: string;
  type: 'add' | 'approve' | 'flag' | 'assign' | 'update' | 'delete' | 'create' | 'remove';
  message: string;
  target?: string;
  timestamp: string;
  user?: string;
  group?: string;
}

const mockActivityLogs: Activity[] = [
  {
    id: '1',
    type: 'add',
    message: 'added new member',
    target: 'Sarah Williams',
    timestamp: '2 minutes ago',
    user: 'Alex Johnson',
    group: 'KYB Work Group',
  },
  {
    id: '2',
    type: 'create',
    message: 'created new role',
    target: 'Senior Analyst',
    timestamp: '15 minutes ago',
    user: 'Alex Johnson',
    group: 'KYB Work Group',
  },
  {
    id: '3',
    type: 'update',
    message: 'updated role permissions',
    target: 'Junior Analyst',
    timestamp: '32 minutes ago',
    user: 'Sarah Williams',
    group: 'KYB Work Group',
  },
  {
    id: '4',
    type: 'assign',
    message: 'assigned member to role',
    target: 'Michael Davis',
    timestamp: '1 hour ago',
    user: 'Alex Johnson',
    group: 'KYB Work Group',
  },
  {
    id: '5',
    type: 'remove',
    message: 'removed member',
    target: 'James Anderson',
    timestamp: '2 hours ago',
    user: 'Alex Johnson',
    group: 'KYB Work Group',
  },
  {
    id: '6',
    type: 'create',
    message: 'created new work group',
    target: 'External Onboarding',
    timestamp: '3 hours ago',
    user: 'Robert Smith',
    group: 'System Administrators',
  },
  {
    id: '7',
    type: 'add',
    message: 'added new member',
    target: 'Emily Thompson',
    timestamp: '4 hours ago',
    user: 'Emily Thompson',
    group: 'External Onboarding',
  },
  {
    id: '8',
    type: 'update',
    message: 'updated member role',
    target: 'David Martinez',
    timestamp: '5 hours ago',
    user: 'Emily Thompson',
    group: 'External Onboarding',
  },
  {
    id: '9',
    type: 'flag',
    message: 'flagged permission conflict',
    target: 'Olivia Rhye',
    timestamp: '6 hours ago',
    user: 'System',
    group: 'Document Viewers',
  },
  {
    id: '10',
    type: 'approve',
    message: 'approved role configuration',
    target: 'Approval Manager',
    timestamp: '1 day ago',
    user: 'Jennifer Taylor',
    group: 'System Administrators',
  },
];

const getActivityIcon = (type: Activity['type']) => {
  const icons = {
    add: 'person_add',
    approve: 'check_circle',
    flag: 'flag',
    assign: 'assignment_ind',
    update: 'edit',
    delete: 'delete',
    create: 'add_circle',
    remove: 'person_remove',
  };
  return icons[type];
};

const getActivityColor = (type: Activity['type']) => {
  const colors = {
    add: 'bg-primary/20 text-primary',
    approve: 'bg-primary/20 text-primary',
    flag: 'bg-red-500/20 text-red-500',
    assign: 'bg-primary/20 text-primary',
    update: 'bg-amber-500/20 text-amber-500',
    delete: 'bg-red-500/20 text-red-500',
    create: 'bg-green-500/20 text-green-500',
    remove: 'bg-red-500/20 text-red-500',
  };
  return colors[type];
};

export default function TeamRolesPage() {
  const router = useRouter();
  const [selectedGroup, setSelectedGroup] = useState<PermissionGroup | null>(
    allPermissionGroups[0] || null
  );
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('roles');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [sortField, setSortField] = useState<'name' | 'role' | 'group' | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [activitySortField, setActivitySortField] = useState<'user' | 'group' | 'time' | null>(null);
  const [activitySortDirection, setActivitySortDirection] = useState<'asc' | 'desc'>('asc');

  // 获取选中权限组的成员
  const groupMembers = useMemo(() => {
    if (!selectedGroup) return [];
    return getMembersByGroupId(selectedGroup.id);
  }, [selectedGroup]);

  // 检测权限冲突
  const activeConflicts = useMemo(() => {
    return permissionConflicts.filter((conflict) => {
      // 检查冲突的权限组是否在当前选中的权限组中
      return conflict.conflictingGroups.some((groupId) =>
        allPermissionGroups.some((g) => g.id === groupId)
      );
    });
  }, []);

  const handleSelectGroup = (group: PermissionGroup) => {
    setSelectedGroup(group);
    setSelectedRole(null);
    setActiveTab('roles');
  };

  const handleRoleClick = (role: Role) => {
    setSelectedRole(role);
  };

  const handleMemberClick = (member: Member) => {
    setEditingMember(member);
    setIsMemberModalOpen(true);
  };

  const handleCreateGroup = () => {
    // TODO: 打开创建权限组对话框
    console.log('Create new group');
  };

  const handleCreateRole = () => {
    setEditingRole(null);
    setIsRoleModalOpen(true);
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setIsRoleModalOpen(true);
  };

  const handleSaveRole = (role: Role) => {
    if (!selectedGroup) return;

    // 更新权限组中的角色
    const updatedGroup: PermissionGroup = {
      ...selectedGroup,
      roles: editingRole
        ? selectedGroup.roles.map((r) => (r.id === role.id ? role : r))
        : [...selectedGroup.roles, role],
    };

    // TODO: 在实际应用中，这里应该调用API保存
    setSelectedGroup(updatedGroup);
    setSelectedRole(role);
  };

  const handleAddMember = (memberData: Omit<Member, 'id' | 'joinedAt'>) => {
    if (!selectedGroup) return;

    const newMember: Member = {
      ...memberData,
      id: `member_${Date.now()}`,
      joinedAt: new Date().toISOString(),
    };

    // TODO: 在实际应用中，这里应该调用API保存
    console.log('Add member:', newMember);
  };

  const handleUpdateMember = (member: Member) => {
    // TODO: 在实际应用中，这里应该调用API更新
    console.log('Update member:', member);
  };

  const handleRemoveMember = (memberId: string) => {
    // TODO: 在实际应用中，这里应该调用API删除
    console.log('Remove member:', memberId);
  };

  const handleEditPermissions = () => {
    if (selectedRole) {
      handleEditRole(selectedRole);
    }
  };

  const handleEditGroup = (group: PermissionGroup) => {
    // TODO: 打开编辑权限组对话框
    console.log('Edit group:', group.id);
    // 可以设置编辑状态，打开编辑模态窗等
  };

  const handleDeleteGroup = (group: PermissionGroup) => {
    // TODO: 确认删除权限组
    if (confirm(`Are you sure you want to delete "${group.name}"? This action cannot be undone.`)) {
      console.log('Delete group:', group.id);
      // 如果删除的是当前选中的组，需要清除选中状态
      if (selectedGroup?.id === group.id) {
        const remainingGroups = allPermissionGroups.filter((g) => g.id !== group.id);
        setSelectedGroup(remainingGroups[0] || null);
      }
    }
  };

  const handleDuplicateGroup = (group: PermissionGroup) => {
    // TODO: 复制权限组
    console.log('Duplicate group:', group.id);
    // 可以创建一个新的权限组，复制当前组的所有配置
  };

  const handleToggleGroupStatus = (group: PermissionGroup) => {
    // TODO: 切换权限组状态（激活/停用）
    const updatedGroup: PermissionGroup = {
      ...group,
      status: group.status === 'active' ? 'inactive' : 'active',
    };
    console.log('Toggle group status:', updatedGroup.id, updatedGroup.status);
    // 如果更新的是当前选中的组，需要更新状态
    if (selectedGroup?.id === group.id) {
      setSelectedGroup(updatedGroup);
    }
  };

  // 处理排序
  const handleSort = (field: 'name' | 'role' | 'group') => {
    if (sortField === field) {
      // 如果点击的是当前排序字段，切换排序方向
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // 如果点击的是新字段，设置为升序
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // 排序后的成员列表
  const sortedMembers = useMemo(() => {
    if (!sortField) return allMembers;

    return [...allMembers].sort((a, b) => {
      let aValue: string;
      let bValue: string;

      if (sortField === 'name') {
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
      } else if (sortField === 'role') {
        const aGroup = allPermissionGroups.find((g) => g.id === a.groupId);
        const bGroup = allPermissionGroups.find((g) => g.id === b.groupId);
        const aRole = aGroup?.roles.find((r) => r.id === a.roleId);
        const bRole = bGroup?.roles.find((r) => r.id === b.roleId);
        aValue = (aRole?.name || 'N/A').toLowerCase();
        bValue = (bRole?.name || 'N/A').toLowerCase();
      } else if (sortField === 'group') {
        const aGroup = allPermissionGroups.find((g) => g.id === a.groupId);
        const bGroup = allPermissionGroups.find((g) => g.id === b.groupId);
        aValue = (aGroup?.name || 'N/A').toLowerCase();
        bValue = (bGroup?.name || 'N/A').toLowerCase();
      } else {
        return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [sortField, sortDirection]);

  // 处理活动日志排序
  const handleActivitySort = (field: 'user' | 'group' | 'time') => {
    if (activitySortField === field) {
      // 如果点击的是当前排序字段，切换排序方向
      setActivitySortDirection(activitySortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // 如果点击的是新字段，设置为升序
      setActivitySortField(field);
      setActivitySortDirection('asc');
    }
  };

  // 将时间字符串转换为可比较的数值（分钟数）
  const parseTimeToMinutes = (timeStr: string): number => {
    const now = Date.now();
    const lower = timeStr.toLowerCase();
    
    if (lower.includes('minute')) {
      const minutes = parseInt(timeStr.match(/\d+/)?.[0] || '0');
      return minutes;
    } else if (lower.includes('hour')) {
      const hours = parseInt(timeStr.match(/\d+/)?.[0] || '0');
      return hours * 60;
    } else if (lower.includes('day')) {
      const days = parseInt(timeStr.match(/\d+/)?.[0] || '0');
      return days * 24 * 60;
    } else if (lower.includes('week')) {
      const weeks = parseInt(timeStr.match(/\d+/)?.[0] || '0');
      return weeks * 7 * 24 * 60;
    }
    return 0;
  };

  // 排序后的活动日志列表
  const sortedActivityLogs = useMemo(() => {
    if (!activitySortField) return mockActivityLogs;

    return [...mockActivityLogs].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      if (activitySortField === 'user') {
        aValue = (a.user || 'System').toLowerCase();
        bValue = (b.user || 'System').toLowerCase();
      } else if (activitySortField === 'group') {
        aValue = (a.group || 'N/A').toLowerCase();
        bValue = (b.group || 'N/A').toLowerCase();
      } else if (activitySortField === 'time') {
        aValue = parseTimeToMinutes(a.timestamp);
        bValue = parseTimeToMinutes(b.timestamp);
      } else {
        return 0;
      }

      if (aValue < bValue) return activitySortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return activitySortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [activitySortField, activitySortDirection]);

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <h2 className="text-text-primary text-xl font-bold leading-tight">Team Management</h2>
              </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-border-dark bg-background-dark/50">
        <div className="flex gap-2 px-8">
          <button
            className={`relative flex items-center gap-2 px-4 py-3 rounded-t-lg transition-all duration-200 ${
              activeTab === 'team-members'
                ? 'bg-card-dark text-text-primary border-t border-x border-border-dark shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-dark/30'
            }`}
            onClick={() => setActiveTab('team-members')}
          >
            <span className={`material-symbols-outlined text-lg transition-all ${
              activeTab === 'team-members' ? 'text-primary' : ''
            }`}>
              group
            </span>
            <span className="text-sm font-semibold leading-normal">Team Members</span>
            {activeTab === 'team-members' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button
            className={`relative flex items-center gap-2 px-4 py-3 rounded-t-lg transition-all duration-200 ${
              activeTab === 'roles'
                ? 'bg-card-dark text-text-primary border-t border-x border-border-dark shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-dark/30'
            }`}
            onClick={() => setActiveTab('roles')}
          >
            <span className={`material-symbols-outlined text-lg transition-all ${
              activeTab === 'roles' ? 'text-primary' : ''
            }`}>
              admin_panel_settings
            </span>
            <span className="text-sm font-semibold leading-normal">Team Roles Management</span>
            {activeTab === 'roles' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button
            className={`relative flex items-center gap-2 px-4 py-3 rounded-t-lg transition-all duration-200 ${
              activeTab === 'activity-log'
                ? 'bg-card-dark text-text-primary border-t border-x border-border-dark shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-dark/30'
            }`}
            onClick={() => setActiveTab('activity-log')}
          >
            <span className={`material-symbols-outlined text-lg transition-all ${
              activeTab === 'activity-log' ? 'text-primary' : ''
            }`}>
              history
            </span>
            <span className="text-sm font-semibold leading-normal">Activity Log</span>
            {activeTab === 'activity-log' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>
      </div>

      {/* 权限冲突警告 */}
      {activeConflicts.length > 0 && (
        <div className="flex items-center gap-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mx-8 mt-6">
          <span className="material-symbols-outlined text-yellow-500 text-2xl">warning</span>
          <div className="flex-grow">
            <p className="text-yellow-500 text-sm font-bold">
              Conflict Detected for {activeConflicts[0].userName}
            </p>
            <p className="text-text-secondary text-sm">
              {activeConflicts[0].message}{' '}
              <a className="font-semibold text-yellow-500 underline cursor-pointer" href="#">
                Resolve now
              </a>
            </p>
          </div>
          <button className="text-text-secondary hover:text-text-primary">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>
      )}

      {/* Main Content - 混合布局 */}
      <div className={`flex-1 p-8 min-h-0 ${activeTab === 'team-members' ? 'flex flex-col' : activeTab === 'roles' ? 'flex flex-col' : ''}`}>
        {activeTab === 'roles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
            {/* 左侧：权限组列表 (25%) */}
            <div className="lg:col-span-3 flex flex-col min-h-0">
              <PermissionGroupList
                groups={allPermissionGroups}
                selectedGroupId={selectedGroup?.id || null}
                onSelectGroup={handleSelectGroup}
                onCreateGroup={handleCreateGroup}
                onEditGroup={handleEditGroup}
                onDeleteGroup={handleDeleteGroup}
                onDuplicateGroup={handleDuplicateGroup}
                onToggleGroupStatus={handleToggleGroupStatus}
              />
            </div>

            {/* 中间：组织架构图 + 工作负载概览 (50%) */}
            <div className="lg:col-span-6 flex flex-col min-h-0" style={{ gap: '30px' }}>
              <div className="flex-[2] min-h-0 flex flex-col">
                <OrgChart
                  selectedGroup={selectedGroup}
                  onRoleClick={handleRoleClick}
                  onMemberClick={handleMemberClick}
                />
              </div>
              <div className="flex-1 min-h-0">
                <WorkloadOverview
                  members={groupMembers}
                  onMemberClick={handleMemberClick}
                />
              </div>
            </div>

            {/* 右侧：权限预览面板 (25%) */}
            <div className="lg:col-span-3 flex flex-col min-h-0">
              <PermissionPreviewPanel
                selectedRole={selectedRole}
                selectedGroup={selectedGroup}
                onEdit={handleEditPermissions}
              />
            </div>
          </div>
        )}

        {activeTab === 'team-members' && (
          <div className="flex flex-col h-full w-full">
            <div className="mb-6 flex justify-end flex-shrink-0">
              <button
                className="flex items-center justify-center gap-2 h-9 px-3 bg-primary text-background-dark text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors"
                onClick={() => {
                  setEditingMember(null);
                  setIsMemberModalOpen(true);
                }}
              >
                <span className="material-symbols-outlined text-lg">person_add</span>
                <span>Add Member</span>
              </button>
            </div>
            <div className="flex-1 min-h-0 bg-card-dark rounded-lg border border-border-dark overflow-hidden flex flex-col">
              <div className="flex-1 overflow-auto">
                <table className="w-full text-left text-sm min-w-[640px]">
                  <thead className="sticky top-0 bg-card-dark z-10">
                    <tr className="text-text-secondary border-b border-border-dark">
                      <th 
                        className="py-3 px-4 font-medium whitespace-nowrap cursor-pointer hover:text-text-primary transition-colors select-none group" 
                        scope="col"
                        onClick={() => handleSort('name')}
                      >
                        <div className="flex items-center gap-2">
                          <span>Name</span>
                          <div className="flex flex-col items-center justify-center">
                            {sortField === 'name' ? (
                              <span className="material-symbols-outlined text-base text-primary">
                                {sortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                              </span>
                            ) : (
                              <span className="material-symbols-outlined text-xs text-text-secondary/40 group-hover:text-text-secondary/60 transition-colors">
                                swap_vert
                              </span>
                            )}
                          </div>
                        </div>
                      </th>
                      <th className="py-3 px-4 font-medium whitespace-nowrap" scope="col">
                        Email
                      </th>
                      <th 
                        className="py-3 px-4 font-medium whitespace-nowrap cursor-pointer hover:text-text-primary transition-colors select-none group" 
                        scope="col"
                        onClick={() => handleSort('role')}
                      >
                        <div className="flex items-center gap-2">
                          <span>Role</span>
                          <div className="flex flex-col items-center justify-center">
                            {sortField === 'role' ? (
                              <span className="material-symbols-outlined text-base text-primary">
                                {sortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                              </span>
                            ) : (
                              <span className="material-symbols-outlined text-xs text-text-secondary/40 group-hover:text-text-secondary/60 transition-colors">
                                swap_vert
                              </span>
                            )}
                          </div>
                        </div>
                      </th>
                      <th 
                        className="py-3 px-4 font-medium whitespace-nowrap cursor-pointer hover:text-text-primary transition-colors select-none group" 
                        scope="col"
                        onClick={() => handleSort('group')}
                      >
                        <div className="flex items-center gap-2">
                          <span>Group</span>
                          <div className="flex flex-col items-center justify-center">
                            {sortField === 'group' ? (
                              <span className="material-symbols-outlined text-base text-primary">
                                {sortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                              </span>
                            ) : (
                              <span className="material-symbols-outlined text-xs text-text-secondary/40 group-hover:text-text-secondary/60 transition-colors">
                                swap_vert
                              </span>
                            )}
                          </div>
                        </div>
                      </th>
                      <th className="py-3 px-4 font-medium text-right whitespace-nowrap" scope="col">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedMembers.map((member) => {
                      const memberGroup = allPermissionGroups.find((g) => g.id === member.groupId);
                      const role = memberGroup?.roles.find((r) => r.id === member.roleId);
                      return (
                        <tr key={member.id} className="border-b border-border-dark hover:bg-background-dark/50 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              {member.avatar ? (
                                <img
                                  className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                                  src={member.avatar}
                                  alt={`Avatar of ${member.name}`}
                                />
                              ) : (
                                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                                  <span className="text-text-secondary text-xs font-bold">
                                    {member.name.charAt(0)}
                                  </span>
                                </div>
                              )}
                              <span className="font-medium text-text-primary truncate">{member.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-text-secondary whitespace-nowrap truncate max-w-[200px]">{member.email}</td>
                          <td className="py-3 px-4 text-text-secondary whitespace-nowrap">{role?.name || 'N/A'}</td>
                          <td className="py-3 px-4 text-text-secondary whitespace-nowrap">{memberGroup?.name || 'N/A'}</td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              className="font-medium text-primary hover:text-primary/80 transition-colors"
                              onClick={() => {
                                setEditingMember(member);
                                setIsMemberModalOpen(true);
                              }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity-log' && (
          <div className="flex flex-col h-full w-full">
            <div className="flex-1 min-h-0 bg-card-dark rounded-lg border border-border-dark overflow-hidden flex flex-col">
              <div className="flex-1 overflow-auto">
                <div className="min-w-[640px]">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-card-dark z-10">
                      <tr className="text-text-secondary border-b border-border-dark">
                        <th className="py-3 px-4 font-medium whitespace-nowrap" scope="col">
                          Activity
                        </th>
                        <th 
                          className="py-3 px-4 font-medium whitespace-nowrap cursor-pointer hover:text-text-primary transition-colors select-none group" 
                          scope="col"
                          onClick={() => handleActivitySort('user')}
                        >
                          <div className="flex items-center gap-2">
                            <span>User</span>
                            <div className="flex flex-col items-center justify-center">
                              {activitySortField === 'user' ? (
                                <span className="material-symbols-outlined text-base text-primary">
                                  {activitySortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                                </span>
                              ) : (
                                <span className="material-symbols-outlined text-xs text-text-secondary/40 group-hover:text-text-secondary/60 transition-colors">
                                  swap_vert
                                </span>
                              )}
                            </div>
                          </div>
                        </th>
                        <th 
                          className="py-3 px-4 font-medium whitespace-nowrap cursor-pointer hover:text-text-primary transition-colors select-none group" 
                          scope="col"
                          onClick={() => handleActivitySort('group')}
                        >
                          <div className="flex items-center gap-2">
                            <span>Group</span>
                            <div className="flex flex-col items-center justify-center">
                              {activitySortField === 'group' ? (
                                <span className="material-symbols-outlined text-base text-primary">
                                  {activitySortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                                </span>
                              ) : (
                                <span className="material-symbols-outlined text-xs text-text-secondary/40 group-hover:text-text-secondary/60 transition-colors">
                                  swap_vert
                                </span>
                              )}
                            </div>
                          </div>
                        </th>
                        <th 
                          className="py-3 px-4 font-medium whitespace-nowrap cursor-pointer hover:text-text-primary transition-colors select-none group" 
                          scope="col"
                          onClick={() => handleActivitySort('time')}
                        >
                          <div className="flex items-center gap-2">
                            <span>Time</span>
                            <div className="flex flex-col items-center justify-center">
                              {activitySortField === 'time' ? (
                                <span className="material-symbols-outlined text-base text-primary">
                                  {activitySortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward'}
                                </span>
                              ) : (
                                <span className="material-symbols-outlined text-xs text-text-secondary/40 group-hover:text-text-secondary/60 transition-colors">
                                  swap_vert
                                </span>
                              )}
                            </div>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedActivityLogs.map((activity, index) => (
                        <tr 
                          key={activity.id} 
                          className={`border-b border-border-dark hover:bg-background-dark/50 transition-colors ${
                            index === 0 ? '' : ''
                          }`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex items-center justify-center size-10 rounded-full ${getActivityColor(
                                  activity.type,
                                )} flex-shrink-0`}
                              >
                                <span className="material-symbols-outlined text-base">
                                  {getActivityIcon(activity.type)}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-text-primary text-sm">
                                  {activity.user && (
                                    <>
                                      <span className="font-semibold">{activity.user}</span>{' '}
                                    </>
                                  )}
                                  {activity.message}{' '}
                                  {activity.target && (
                                    <span className="font-semibold text-primary">
                                      {activity.target}
                                    </span>
                                  )}
                                  {activity.target && '.'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-text-secondary whitespace-nowrap">
                            {activity.user || 'System'}
                          </td>
                          <td className="py-3 px-4 text-text-secondary whitespace-nowrap">
                            {activity.group || 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-text-secondary whitespace-nowrap">
                            {activity.timestamp}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <RoleConfigModal
        role={editingRole}
        isOpen={isRoleModalOpen}
        onClose={() => {
          setIsRoleModalOpen(false);
          setEditingRole(null);
        }}
        onSave={handleSaveRole}
      />

      <MemberManagementModal
        isOpen={isMemberModalOpen}
        onClose={() => {
          setIsMemberModalOpen(false);
          setEditingMember(null);
        }}
        group={selectedGroup}
        member={editingMember}
        onAdd={handleAddMember}
        onUpdate={handleUpdateMember}
        onRemove={handleRemoveMember}
      />
    </>
  );
}
