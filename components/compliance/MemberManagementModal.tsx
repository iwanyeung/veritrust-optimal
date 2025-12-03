'use client';

import { useState, useEffect, useMemo } from 'react';
import { Member, Role, PermissionGroup } from '@/lib/types/team-roles';
import { CustomSelect, SelectOption } from './CustomSelect';
import { allPermissionGroups } from '@/lib/mock/teamRolesData';

interface MemberManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: PermissionGroup | null;
  member?: Member | null;
  onAdd: (member: Omit<Member, 'id' | 'joinedAt'>) => void;
  onUpdate?: (member: Member) => void;
  onRemove?: (memberId: string) => void;
}

export function MemberManagementModal({
  isOpen,
  onClose,
  group,
  member,
  onAdd,
  onUpdate,
  onRemove,
}: MemberManagementModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    groupId: '',
    roleId: '',
  });

  // 获取当前选中的工作组
  const selectedGroup = useMemo(() => {
    return allPermissionGroups.find((g) => g.id === formData.groupId) || group;
  }, [formData.groupId, group]);

  // 获取当前工作组可用的角色
  const availableRoles = useMemo(() => {
    return selectedGroup?.roles || [];
  }, [selectedGroup]);

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name,
        email: member.email,
        groupId: member.groupId,
        roleId: member.roleId,
      });
    } else {
      setFormData({
        name: '',
        email: '',
        groupId: group?.id || '',
        roleId: group?.roles[0]?.id || '',
      });
    }
  }, [member, group, isOpen]);

  // 当工作组改变时，重置角色选择
  useEffect(() => {
    if (formData.groupId && !member) {
      const newGroup = allPermissionGroups.find((g) => g.id === formData.groupId);
      if (newGroup && newGroup.roles.length > 0) {
        setFormData((prev) => ({
          ...prev,
          roleId: newGroup.roles[0].id,
        }));
      }
    }
  }, [formData.groupId, member]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!formData.name || !formData.email || !formData.groupId || !formData.roleId) {
      alert('Please fill in all required fields');
      return;
    }

    if (member && onUpdate) {
      onUpdate({
        ...member,
        name: formData.name,
        email: formData.email,
        groupId: formData.groupId,
        roleId: formData.roleId,
      });
    } else {
      onAdd({
        name: formData.name,
        email: formData.email,
        groupId: formData.groupId,
        roleId: formData.roleId,
        workload: 0,
        assignedTasks: [],
      });
    }

    onClose();
  };

  const handleRemove = () => {
    if (member && onRemove && confirm(`Are you sure you want to remove member ${member.name}?`)) {
      onRemove(member.id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="rounded-xl bg-card-dark border border-border-dark shadow-2xl shadow-black/20 w-full max-w-5xl max-h-[85vh] overflow-hidden flex flex-col"
        style={{ minWidth: '700px', boxSizing: 'border-box' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-dark flex-shrink-0">
          <h3 className="text-text-primary text-xl font-bold" style={{ minWidth: '0', width: '100%' }}>
            {member ? 'Edit Member' : 'Add New Member'}
          </h3>
          <button
            className="text-text-secondary hover:text-text-primary transition-colors"
            onClick={onClose}
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Content - 横向布局 */}
        <div className="flex-1 overflow-hidden p-6" style={{ minWidth: '0' }}>
          <div className="grid grid-cols-2 gap-6 h-full">
            {/* 左侧：表单字段 */}
            <div className="flex flex-col gap-4 overflow-y-auto pr-4" style={{ minWidth: '0' }}>
              <div style={{ width: '100%', minWidth: '0' }}>
                <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                  Name *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-colors"
                  style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter member name"
                />
              </div>

              <div style={{ width: '100%', minWidth: '0' }}>
                <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                  Email *
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-colors"
                  style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="member@veritrust.com"
                />
              </div>

              <div style={{ width: '100%', minWidth: '0' }}>
                <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                  Work Group *
                </label>
                <CustomSelect
                  value={formData.groupId}
                  onChange={(value) => setFormData({ ...formData, groupId: value, roleId: '' })}
                  options={allPermissionGroups.map((g) => ({
                    value: g.id,
                    label: g.name,
                  }))}
                  placeholder="Select a work group"
                  className="w-full"
                />
              </div>

              <div style={{ width: '100%', minWidth: '0' }}>
                <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                  Role *
                </label>
                <CustomSelect
                  value={formData.roleId}
                  onChange={(value) => setFormData({ ...formData, roleId: value })}
                  options={availableRoles.map((role) => ({
                    value: role.id,
                    label: `${role.name} (Level ${role.level})`,
                  }))}
                  placeholder="Select a role"
                  className="w-full"
                  disabled={!formData.groupId || availableRoles.length === 0}
                />
              </div>
            </div>

            {/* 右侧：权限预览 */}
            <div className="flex flex-col overflow-y-auto pl-4 border-l border-border-dark" style={{ minWidth: '0' }}>
              {formData.roleId && selectedGroup ? (
                <>
                  <p className="text-sm font-semibold text-primary mb-3" style={{ width: '100%', minWidth: '0' }}>Selected Role Permissions</p>
                  <div className="space-y-2" style={{ width: '100%', minWidth: '0' }}>
                    {selectedGroup.roles
                      .find((r) => r.id === formData.roleId)
                      ?.permissions.map((perm) => (
                        <div key={perm.id} className="flex items-start gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors" style={{ width: '100%', minWidth: '0' }}>
                          <span className="material-symbols-outlined text-primary text-sm flex-shrink-0" style={{ fontSize: 16 }}>
                            check_circle
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-text-primary font-medium" style={{ width: '100%', minWidth: '0' }}>{perm.name}</p>
                            <p className="text-xs text-text-secondary line-clamp-1" style={{ width: '100%', minWidth: '0' }}>{perm.description}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <span className="material-symbols-outlined text-text-secondary text-4xl mb-2">lock</span>
                    <p className="text-text-secondary text-sm">Select a role to view permissions</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border-dark flex-shrink-0" style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}>
          {member && onRemove && (
            <button
              className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors text-sm font-medium whitespace-nowrap flex-shrink-0"
              onClick={handleRemove}
            >
              Remove Member
            </button>
          )}
          <div className="flex items-center gap-3 ml-auto" style={{ minWidth: '0' }}>
            <button
              className="px-4 py-2 rounded-lg bg-white/10 text-text-primary hover:bg-white/20 transition-colors text-sm font-medium whitespace-nowrap flex-shrink-0"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-bold whitespace-nowrap flex-shrink-0"
              onClick={handleSave}
            >
              {member ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

