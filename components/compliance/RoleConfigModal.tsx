'use client';

import { useState, useEffect } from 'react';
import { Role, Permission, RiskLevel } from '@/lib/types/team-roles';
import { allPermissions } from '@/lib/mock/teamRolesData';

interface RoleConfigModalProps {
  role: Role | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (role: Role) => void;
}

export function RoleConfigModal({ role, isOpen, onClose, onSave }: RoleConfigModalProps) {
  const [formData, setFormData] = useState<Partial<Role>>({
    name: '',
    description: '',
    level: 1,
    riskThresholds: {
      maxRiskLevel: 'low',
      maxAIScore: 10,
    },
    canApprove: false,
    canReview: false,
    canFinalApprove: false,
    permissions: [],
  });

  useEffect(() => {
    if (role) {
      setFormData({
        name: role.name,
        description: role.description,
        level: role.level,
        riskThresholds: role.riskThresholds,
        canApprove: role.canApprove,
        canReview: role.canReview,
        canFinalApprove: role.canFinalApprove,
        permissions: role.permissions,
      });
    } else {
      // 新建角色时的默认值
      setFormData({
        name: '',
        description: '',
        level: 1,
        riskThresholds: {
          maxRiskLevel: 'low',
          maxAIScore: 10,
        },
        canApprove: false,
        canReview: false,
        canFinalApprove: false,
        permissions: [],
      });
    }
  }, [role, isOpen]);

  if (!isOpen) return null;

  const togglePermission = (permissionId: string) => {
    const permission = allPermissions.find((p) => p.id === permissionId);
    if (!permission) return;

    const currentPermissions = formData.permissions || [];
    const isSelected = currentPermissions.some((p) => p.id === permissionId);

    setFormData({
      ...formData,
      permissions: isSelected
        ? currentPermissions.filter((p) => p.id !== permissionId)
        : [...currentPermissions, permission],
    });
  };

  const handleSave = () => {
    if (!formData.name || !formData.description) {
      alert('Please fill in role name and description');
      return;
    }

    const updatedRole: Role = {
      id: role?.id || `role_${Date.now()}`,
      name: formData.name!,
      description: formData.description!,
      level: formData.level || 1,
      memberCount: role?.memberCount || 0,
      permissions: formData.permissions || [],
      riskThresholds: formData.riskThresholds || {
        maxRiskLevel: 'low',
        maxAIScore: 10,
      },
      canApprove: formData.canApprove || false,
      canReview: formData.canReview || false,
      canFinalApprove: formData.canFinalApprove || false,
      createdAt: role?.createdAt || new Date().toISOString(),
    };

    onSave(updatedRole);
    onClose();
  };

  // 按类别分组权限
  const groupedPermissions = allPermissions.reduce((acc, perm) => {
    if (!acc[perm.category]) {
      acc[perm.category] = [];
    }
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  const categoryLabels: Record<string, string> = {
    applicants: 'Applicants',
    documents: 'Documents',
    reports: 'Reporting',
    settings: 'Settings',
    team: 'Team Management',
    workflow: 'Workflow',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="rounded-xl bg-card-dark border border-border-dark shadow-2xl shadow-black/20 w-full max-w-6xl max-h-[85vh] overflow-hidden flex flex-col"
        style={{ minWidth: '800px', boxSizing: 'border-box' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-dark">
          <h3 className="text-text-primary text-xl font-bold">
            {role ? 'Edit Role' : 'Create New Role'}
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
            {/* 左侧：基本信息、风险阈值、审批权限 */}
            <div className="flex flex-col gap-6 overflow-y-auto pr-4" style={{ minWidth: '0' }}>
              {/* Basic Information */}
              <div className="space-y-3">
                <h4 className="text-text-primary font-semibold text-base">Basic Information</h4>
                <div className="space-y-3">
                  <div style={{ width: '100%', minWidth: '0' }}>
                    <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Role Name *
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 rounded-lg bg-background-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                      style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Junior Analyst"
                    />
                  </div>
                  <div style={{ width: '100%', minWidth: '0' }}>
                    <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Description *
                    </label>
                    <textarea
                      className="w-full px-4 py-2 rounded-lg bg-background-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 resize-none"
                      style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                      rows={2}
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Describe the role's responsibilities..."
                    />
                  </div>
                  <div style={{ width: '100%', minWidth: '0' }}>
                    <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>Level</label>
                    <select
                      className="w-full px-4 py-2 rounded-lg bg-background-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                      style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                      value={formData.level || 1}
                      onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                    >
                      <option value={1}>Level 1 - Junior</option>
                      <option value={2}>Level 2 - Senior</option>
                      <option value={3}>Level 3 - Head</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Risk Thresholds */}
              <div className="space-y-3">
                <h4 className="text-text-primary font-semibold text-base">Risk Thresholds</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div style={{ width: '100%', minWidth: '0' }}>
                    <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Max Risk Level
                    </label>
                    <select
                      className="w-full px-4 py-2 rounded-lg bg-background-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                      style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                      value={formData.riskThresholds?.maxRiskLevel || 'low'}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          riskThresholds: {
                            ...formData.riskThresholds!,
                            maxRiskLevel: e.target.value as RiskLevel | 'all',
                          },
                        })
                      }
                    >
                      <option value="low">Low Risk Only</option>
                      <option value="medium">Low & Medium Risk</option>
                      <option value="high">All Risk Levels</option>
                      <option value="all">All (Unlimited)</option>
                    </select>
                  </div>
                  <div style={{ width: '100%', minWidth: '0' }}>
                    <label className="block text-text-secondary text-sm font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Max AI Score
                    </label>
                    <input
                      type="number"
                      className="w-full px-4 py-2 rounded-lg bg-background-dark border border-border-dark text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                      style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                      value={formData.riskThresholds?.maxAIScore === null ? '' : formData.riskThresholds?.maxAIScore || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          riskThresholds: {
                            ...formData.riskThresholds!,
                            maxAIScore: e.target.value === '' ? null : parseInt(e.target.value),
                          },
                        })
                      }
                      placeholder="Unlimited"
                      min={0}
                      max={100}
                    />
                  </div>
                </div>
              </div>

              {/* Approval Permissions */}
              <div className="space-y-3">
                <h4 className="text-text-primary font-semibold text-base">Approval Permissions</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <input
                      type="checkbox"
                      className="size-5 rounded border-white/20 bg-white/5 text-primary focus:ring-primary flex-shrink-0"
                      checked={formData.canReview || false}
                      onChange={(e) => setFormData({ ...formData, canReview: e.target.checked })}
                    />
                    <span className="text-text-primary text-sm">Can Review Applications</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <input
                      type="checkbox"
                      className="size-5 rounded border-white/20 bg-white/5 text-primary focus:ring-primary flex-shrink-0"
                      checked={formData.canApprove || false}
                      onChange={(e) => setFormData({ ...formData, canApprove: e.target.checked })}
                    />
                    <span className="text-text-primary text-sm">Can Approve Applications</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <input
                      type="checkbox"
                      className="size-5 rounded border-white/20 bg-white/5 text-primary focus:ring-primary flex-shrink-0"
                      checked={formData.canFinalApprove || false}
                      onChange={(e) => setFormData({ ...formData, canFinalApprove: e.target.checked })}
                    />
                    <span className="text-text-primary text-sm">Can Final Approve (High Risk)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* 右侧：权限选择 */}
            <div className="flex flex-col overflow-y-auto pl-4 border-l border-border-dark" style={{ minWidth: '0' }}>
              <h4 className="text-text-primary font-semibold text-base mb-4">Permissions</h4>
              <div className="space-y-4">
                {Object.entries(groupedPermissions).map(([category, permissions]) => (
                  <div key={category}>
                    <h5 className="text-text-secondary text-sm font-medium mb-2">
                      {categoryLabels[category] || category}
                    </h5>
                    <div className="space-y-2">
                      {permissions.map((permission) => {
                        const isSelected = formData.permissions?.some((p) => p.id === permission.id);
                        return (
                          <label
                            key={permission.id}
                            className="flex items-start gap-2 p-2 rounded-lg bg-background-dark border border-border-dark hover:border-primary/50 transition-colors cursor-pointer"
                            style={{ width: '100%', minWidth: '0' }}
                          >
                            <input
                              type="checkbox"
                              className="mt-0.5 size-4 cursor-pointer rounded border-white/20 bg-white/5 text-primary focus:ring-primary flex-shrink-0"
                              checked={isSelected}
                              onChange={() => togglePermission(permission.id)}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-text-primary font-medium text-xs" style={{ width: '100%', minWidth: '0' }}>{permission.name}</p>
                              <p className="text-text-secondary text-[10px] line-clamp-1" style={{ width: '100%', minWidth: '0' }}>{permission.description}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border-dark">
          <button
            className="px-4 py-2 rounded-lg bg-white/10 text-text-primary hover:bg-white/20 transition-colors text-sm font-medium"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-bold"
            onClick={handleSave}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

