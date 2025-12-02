'use client';

import { Role, PermissionGroup } from '@/lib/types/team-roles';

interface PermissionPreviewPanelProps {
  selectedRole?: Role | null;
  selectedGroup?: PermissionGroup | null;
  onEdit?: () => void;
  onClose?: () => void;
}

export function PermissionPreviewPanel({
  selectedRole,
  selectedGroup,
  onEdit,
  onClose,
}: PermissionPreviewPanelProps) {
  // 如果没有选中角色，使用权限组的第一个角色或显示默认信息
  const displayRole = selectedRole || (selectedGroup?.roles[0]);

  if (!displayRole && !selectedGroup) {
    return (
      <div className="flex flex-col bg-card-dark rounded-xl border border-border-dark">
        <div className="px-4 py-3 border-b border-border-dark flex items-center justify-between gap-2">
          <h3 className="text-text-primary text-base font-bold leading-tight">Preview of Access Levels</h3>
          {onClose && (
            <button
              className="text-text-secondary hover:text-text-primary transition-colors"
              onClick={onClose}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
            </button>
          )}
        </div>
        <div className="flex-1 p-4 flex items-center justify-center min-h-[150px]">
          <div className="text-center">
            <span className="material-symbols-outlined text-text-secondary text-3xl mb-2">lock</span>
            <p className="text-text-secondary text-base">Select a role to view permission details</p>
          </div>
        </div>
      </div>
    );
  }

  // 按类别分组权限
  const groupedPermissions = displayRole?.permissions.reduce((acc, perm) => {
    if (!acc[perm.category]) {
      acc[perm.category] = [];
    }
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, typeof displayRole.permissions>) || {};

  const categoryLabels: Record<string, string> = {
    applicants: 'Applicants',
    documents: 'Documents',
    reports: 'Reporting',
    settings: 'Settings',
    team: 'Team Management',
    workflow: 'Workflow',
  };

  return (
      <div className="flex flex-col bg-card-dark rounded-xl border border-border-dark h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-border-dark flex items-center justify-between gap-2 flex-shrink-0">
        <h3 className="text-text-primary text-base font-bold leading-tight">Preview of Access Levels</h3>
        {onClose && (
          <button
            className="text-text-secondary hover:text-text-primary transition-colors"
            onClick={onClose}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
          </button>
        )}
      </div>
      <div className="flex flex-col flex-1 p-4 space-y-3 overflow-y-auto">
        {/* 角色信息 */}
        <div className="flex flex-col gap-1.5">
          <p className="text-base font-bold text-text-primary">{displayRole?.name}</p>
          <p className="text-sm text-text-secondary leading-relaxed">{displayRole?.description}</p>
        </div>

        {/* 风险阈值信息 */}
        {displayRole && (
          <div className="flex flex-col gap-2 p-3 bg-white/5 rounded-lg border border-white/10">
            <p className="text-sm font-semibold text-primary">Risk Thresholds</p>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-text-secondary">Max Risk Level:</span>
                <span className="text-text-primary font-semibold">
                  {displayRole.riskThresholds.maxRiskLevel === 'all'
                    ? 'All Levels'
                    : displayRole.riskThresholds.maxRiskLevel.charAt(0).toUpperCase() +
                      displayRole.riskThresholds.maxRiskLevel.slice(1)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-text-secondary">Max AI Score:</span>
                <span className="text-text-primary font-semibold">
                  {displayRole.riskThresholds.maxAIScore === null
                    ? 'Unlimited'
                    : `≤ ${displayRole.riskThresholds.maxAIScore}`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-text-secondary">Can Approve:</span>
                <span className={`font-semibold ${displayRole.canApprove ? 'text-primary' : 'text-text-secondary'}`}>
                  {displayRole.canApprove ? 'Yes' : 'No'}
                </span>
              </div>
              {displayRole.canFinalApprove && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-secondary">Final Approval:</span>
                  <span className="text-primary font-semibold">Yes</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 权限列表 */}
        {Object.entries(groupedPermissions).map(([category, permissions]) => (
          <div key={category}>
            <p className="text-sm font-semibold text-primary mb-2">
              {categoryLabels[category] || category}
            </p>
            <div className="space-y-1.5">
              {permissions.map((permission) => (
                <div key={permission.id} className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-primary flex-shrink-0" style={{ fontSize: 18 }}>
                    check_circle
                  </span>
                  <p className="text-sm text-text-primary leading-relaxed">{permission.description || permission.name}</p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* 如果没有权限 */}
        {displayRole && displayRole.permissions.length === 0 && (
          <div className="text-center py-4">
            <p className="text-text-secondary text-base">This role has no permissions</p>
          </div>
        )}
      </div>

      {/* 编辑按钮 */}
      {onEdit && (
        <div className="mt-auto pt-3 border-t border-border-dark px-4 pb-3 flex-shrink-0">
          <button
            className="flex w-full items-center justify-center gap-2 rounded-lg h-10 px-4 bg-white/10 text-text-primary text-sm font-medium leading-normal hover:bg-white/20 transition-colors"
            onClick={onEdit}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit</span>
            <span className="truncate">Edit Role Permissions</span>
          </button>
        </div>
      )}
    </div>
  );
}

