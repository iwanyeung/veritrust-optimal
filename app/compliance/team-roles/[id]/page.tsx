'use client';

import { useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { PermissionGroup, Role, Member } from '@/lib/types/team-roles';
import {
  getPermissionGroupById,
  getMembersByGroupId,
  allPermissionGroups,
} from '@/lib/mock/teamRolesData';
import { RoleConfigModal } from '@/components/compliance/RoleConfigModal';
import { MemberManagementModal } from '@/components/compliance/MemberManagementModal';
import { StatusBadge } from '@/components/compliance/StatusBadge';

type TabType = 'members' | 'roles' | 'permissions';

export default function PermissionGroupDetailPage() {
  const router = useRouter();
  const params = useParams();
  const groupId = params.id as string;

  const [activeTab, setActiveTab] = useState<TabType>('members');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [group, setGroup] = useState<PermissionGroup | null>(
    getPermissionGroupById(groupId) || null
  );

  const members = useMemo(() => {
    if (!group) return [];
    return getMembersByGroupId(group.id);
  }, [group]);

  if (!group) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <span className="material-symbols-outlined text-text-secondary text-4xl mb-2">
            error_outline
          </span>
          <p className="text-text-secondary text-sm">Permission group not found</p>
          <button
            className="mt-4 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
            onClick={() => router.push('/compliance/team-roles')}
          >
            Back to Team Roles
          </button>
        </div>
      </div>
    );
  }

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setIsRoleModalOpen(true);
  };

  const handleCreateRole = () => {
    setEditingRole(null);
    setIsRoleModalOpen(true);
  };

  const handleSaveRole = (role: Role) => {
    const updatedGroup: PermissionGroup = {
      ...group,
      roles: editingRole
        ? group.roles.map((r) => (r.id === role.id ? role : r))
        : [...group.roles, role],
    };
    setGroup(updatedGroup);
    setEditingRole(null);
  };

  const handleAddMember = (memberData: Omit<Member, 'id' | 'joinedAt'>) => {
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

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center size-10 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h2 className="text-text-primary text-xl font-bold leading-tight">{group.name}</h2>
            <p className="text-text-secondary text-sm">{group.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
        <StatusBadge
            status={group.status === 'active' ? 'success' : 'pending'}
            label={group.status.charAt(0).toUpperCase() + group.status.slice(1)}
        />
          <button
            className="text-text-secondary hover:text-text-primary"
            onClick={() => {
              // TODO: 编辑权限组
            }}
          >
            <span className="material-symbols-outlined text-xl">edit</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-border-dark">
        <nav aria-label="Tabs" className="flex space-x-6 px-8">
          <button
            className={`px-1 pb-3 text-sm font-semibold transition-colors ${
              activeTab === 'members'
                ? 'text-primary border-b-2 border-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setActiveTab('members')}
          >
            Assigned Members
          </button>
          <button
            className={`px-1 pb-3 text-sm font-semibold transition-colors ${
              activeTab === 'roles'
                ? 'text-primary border-b-2 border-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setActiveTab('roles')}
          >
            Roles
          </button>
          <button
            className={`px-1 pb-3 text-sm font-semibold transition-colors ${
              activeTab === 'permissions'
                ? 'text-primary border-b-2 border-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            onClick={() => setActiveTab('permissions')}
          >
            Permissions
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="p-8">
        {activeTab === 'members' && (
          <div className="bg-card-dark rounded-lg p-6 border border-border-dark">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-text-primary">
                {members.length} Members Assigned
              </h3>
              <button
                className="flex items-center justify-center gap-2 h-9 px-3 bg-card-dark text-text-primary text-sm font-bold rounded-lg hover:bg-white/10 transition-colors"
                onClick={() => {
                  setEditingMember(null);
                  setIsMemberModalOpen(true);
                }}
              >
                <span className="material-symbols-outlined text-lg">person_add</span>
                <span>Add Member</span>
              </button>
            </div>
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
                  {members.map((member) => {
                    const role = group.roles.find((r) => r.id === member.roleId);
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
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
                      </div>
                    </div>
        )}

        {activeTab === 'roles' && (
          <div className="bg-card-dark rounded-lg p-6 border border-border-dark">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-text-primary">Roles ({group.roles.length})</h3>
              <button
                className="flex items-center justify-center gap-2 h-9 px-3 bg-primary text-background-dark text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors"
                onClick={handleCreateRole}
              >
                <span className="material-symbols-outlined text-lg">add</span>
                <span>Add Role</span>
              </button>
              </div>
            <div className="space-y-4">
              {group.roles.map((role) => {
                const roleMembers = members.filter((m) => m.roleId === role.id);
                return (
                  <div
                    key={role.id}
                    className="p-4 rounded-lg bg-background-dark border border-border-dark hover:border-primary/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                    <div>
                        <h4 className="text-text-primary font-semibold mb-1">{role.name}</h4>
                        <p className="text-text-secondary text-sm">{role.description}</p>
                      </div>
                      <button
                        className="text-text-secondary hover:text-text-primary"
                        onClick={() => handleEditRole(role)}
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-text-secondary">
                      <span>Level {role.level}</span>
                      <span>•</span>
                      <span>{roleMembers.length} members</span>
                      <span>•</span>
                      <span>{role.permissions.length} permissions</span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border-dark">
                      <p className="text-xs text-text-secondary mb-2">Risk Thresholds:</p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-text-secondary">
                          Max Risk:{' '}
                          <span className="text-text-primary font-medium">
                            {role.riskThresholds.maxRiskLevel === 'all'
                              ? 'All'
                              : role.riskThresholds.maxRiskLevel.charAt(0).toUpperCase() +
                                role.riskThresholds.maxRiskLevel.slice(1)}
                          </span>
                        </span>
                        <span className="text-text-secondary">
                          Max AI Score:{' '}
                          <span className="text-text-primary font-medium">
                            {role.riskThresholds.maxAIScore === null
                              ? 'Unlimited'
                              : `≤ ${role.riskThresholds.maxAIScore}`}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
          </div>
        )}

        {activeTab === 'permissions' && (
          <div className="bg-card-dark rounded-lg p-6 border border-border-dark">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Group Permissions Overview</h3>
            <div className="space-y-6">
              {group.roles.map((role) => {
                const groupedPermissions = role.permissions.reduce((acc, perm) => {
                  if (!acc[perm.category]) {
                    acc[perm.category] = [];
                  }
                  acc[perm.category].push(perm);
                  return acc;
                }, {} as Record<string, typeof role.permissions>);

                const categoryLabels: Record<string, string> = {
                  applicants: 'Applicants',
                  documents: 'Documents',
                  reports: 'Reporting',
                  settings: 'Settings',
                  team: 'Team Management',
                  workflow: 'Workflow',
                };

                return (
                  <div key={role.id} className="p-4 rounded-lg bg-background-dark border border-border-dark">
                    <h4 className="text-text-primary font-semibold mb-3">{role.name}</h4>
                    {Object.entries(groupedPermissions).map(([category, permissions]) => (
                      <div key={category} className="mb-4">
                        <p className="text-sm font-semibold text-primary mb-2">
                          {categoryLabels[category] || category}
                        </p>
                        <div className="space-y-1 text-sm">
                          {permissions.map((permission) => (
                            <div key={permission.id} className="flex items-start gap-2">
                              <span
                                className="material-symbols-outlined text-primary"
                                style={{ fontSize: 16 }}
                              >
                                check_circle
                              </span>
                              <p className="text-text-secondary">{permission.description || permission.name}</p>
                </div>
                          ))}
                </div>
              </div>
                    ))}
                  </div>
                );
              })}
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
        group={group}
        member={editingMember}
        onAdd={handleAddMember}
        onUpdate={handleUpdateMember}
        onRemove={handleRemoveMember}
      />
    </>
  );
}
