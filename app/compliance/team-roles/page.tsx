'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PermissionGroup, Role, Member, PermissionConflict } from '@/lib/types/team-roles';
import { allPermissionGroups, permissionConflicts, getMembersByGroupId } from '@/lib/mock/teamRolesData';
import { PermissionGroupList } from '@/components/compliance/PermissionGroupList';
import { OrgChart } from '@/components/compliance/OrgChart';
import { WorkloadOverview } from '@/components/compliance/WorkloadOverview';
import { PermissionPreviewPanel } from '@/components/compliance/PermissionPreviewPanel';
import { RoleConfigModal } from '@/components/compliance/RoleConfigModal';
import { MemberManagementModal } from '@/components/compliance/MemberManagementModal';

type TabType = 'team-members' | 'roles' | 'activity-log';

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

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <h2 className="text-text-primary text-xl font-bold leading-tight">Team Management</h2>
              </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-border-dark">
        <div className="flex gap-8 px-8">
          <button
            className={`flex flex-col items-center justify-center border-b-[3px] pb-[13px] pt-1 transition-colors ${
              activeTab === 'team-members'
                ? 'border-primary text-text-primary'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setActiveTab('team-members')}
          >
            <p className="text-sm font-medium leading-normal">Team Members</p>
          </button>
          <button
            className={`flex flex-col items-center justify-center border-b-[3px] pb-[13px] pt-1 transition-colors ${
              activeTab === 'roles'
                ? 'border-primary text-text-primary'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setActiveTab('roles')}
          >
            <p className="text-sm font-medium leading-normal">Team Roles Management</p>
          </button>
          <button
            className={`flex flex-col items-center justify-center border-b-[3px] pb-[13px] pt-1 transition-colors ${
              activeTab === 'activity-log'
                ? 'border-primary text-text-primary'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setActiveTab('activity-log')}
          >
            <p className="text-sm font-medium leading-normal">Activity Log</p>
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
      <div className="flex-1 p-8">
        {activeTab === 'roles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-280px)]">
            {/* 左侧：权限组列表 (25%) */}
            <div className="lg:col-span-3 flex flex-col min-h-0">
              <PermissionGroupList
                groups={allPermissionGroups}
                selectedGroupId={selectedGroup?.id || null}
                onSelectGroup={handleSelectGroup}
                onCreateGroup={handleCreateGroup}
              />
            </div>

            {/* 中间：组织架构图 + 工作负载概览 (50%) */}
            <div className="lg:col-span-6 flex flex-col min-h-0" style={{ gap: '70px' }}>
              <div className="flex-[2] min-h-0" style={{ minHeight: '600px' }}>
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
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h3 className="text-text-primary text-lg font-semibold mb-4">Team Members</h3>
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
            <div className="bg-card-dark rounded-lg border border-border-dark overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-text-secondary border-b border-border-dark">
                      <th className="py-3 px-4 font-medium" scope="col">
                        Name
                      </th>
                      <th className="py-3 px-4 font-medium" scope="col">
                        Email
                      </th>
                      <th className="py-3 px-4 font-medium" scope="col">
                        Role
                      </th>
                      <th className="py-3 px-4 font-medium text-right" scope="col">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupMembers.map((member) => {
                      const role = selectedGroup?.roles.find((r) => r.id === member.roleId);
                      return (
                        <tr key={member.id} className="border-b border-border-dark">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {member.avatar ? (
                                <img
                                  className="h-8 w-8 rounded-full object-cover"
                                  src={member.avatar}
                                  alt={`Avatar of ${member.name}`}
                                />
                              ) : (
                                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                                  <span className="text-text-secondary text-xs font-bold">
                                    {member.name.charAt(0)}
                                  </span>
                                </div>
                              )}
                              <span className="font-medium text-text-primary">{member.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-text-secondary">{member.email}</td>
                          <td className="py-3 px-4 text-text-secondary">{role?.name || 'N/A'}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              className="font-medium text-red-400 hover:text-red-300"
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
          <div className="max-w-4xl mx-auto">
            <h3 className="text-text-primary text-lg font-semibold mb-4">Activity Log</h3>
            <div className="bg-card-dark rounded-lg border border-border-dark p-6">
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-text-secondary text-4xl mb-2">
                  history
                </span>
                <p className="text-text-secondary text-sm">Activity log coming soon</p>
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
