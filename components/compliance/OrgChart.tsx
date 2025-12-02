'use client';

import { useState, useMemo } from 'react';
import { PermissionGroup, Role, Member } from '@/lib/types/team-roles';
import { getMembersByRoleId, getMembersByGroupId } from '@/lib/mock/teamRolesData';

interface OrgChartProps {
  selectedGroup: PermissionGroup | null;
  onRoleClick?: (role: Role) => void;
  onMemberClick?: (member: Member) => void;
}

export function OrgChart({ selectedGroup, onRoleClick, onMemberClick }: OrgChartProps) {
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());

  const toggleRole = (roleId: string) => {
    const newExpanded = new Set(expandedRoles);
    if (newExpanded.has(roleId)) {
      newExpanded.delete(roleId);
    } else {
      newExpanded.add(roleId);
    }
    setExpandedRoles(newExpanded);
  };

  if (!selectedGroup) {
    return (
      <div className="flex-1 flex items-center justify-center bg-card-dark rounded-xl border border-border-dark">
        <div className="text-center">
          <span className="material-symbols-outlined text-text-secondary text-4xl mb-2">group</span>
          <p className="text-text-secondary text-sm">Select a permission group to view organizational chart</p>
        </div>
      </div>
    );
  }

  // 按层级排序角色（从高到低）
  const sortedRoles = useMemo(() => {
    return [...selectedGroup.roles].sort((a, b) => b.level - a.level);
  }, [selectedGroup.roles]);

  // 按层级分组角色
  const rolesByLevel = useMemo(() => {
    const grouped: Record<number, Role[]> = {};
    sortedRoles.forEach((role) => {
      if (!grouped[role.level]) {
        grouped[role.level] = [];
      }
      grouped[role.level].push(role);
    });
    return grouped;
  }, [sortedRoles]);

  const maxLevel = Math.max(...sortedRoles.map((r) => r.level));
  const minLevel = Math.min(...sortedRoles.map((r) => r.level));

  return (
    <div className="flex-1 flex flex-col bg-card-dark rounded-xl border border-border-dark overflow-hidden min-h-0">
      <div className="px-4 py-3 border-b border-border-dark flex-shrink-0">
        <h3 className="text-text-primary text-base font-bold leading-tight">Organizational Chart</h3>
      </div>
      <div className="flex-1 p-4 relative overflow-auto min-h-0">
        {/* 背景网格 */}
        <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />
        
        <div className="relative h-full flex flex-col items-center justify-between py-12 min-h-[700px]">
          {/* 连接线容器 */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
            {/* 从权限组到最高层级角色的连接线 */}
            {rolesByLevel[maxLevel]?.map((role) => (
              <line
                key={`line-group-${role.id}`}
                x1="50%"
                y1="12%"
                x2="50%"
                y2="30%"
                stroke="rgba(0, 255, 133, 0.4)"
                strokeWidth="2"
              />
            ))}

            {/* 层级之间的连接线 */}
            {Object.keys(rolesByLevel)
              .map(Number)
              .sort((a, b) => b - a)
              .slice(0, -1)
              .map((level) => {
                const currentLevelRoles = rolesByLevel[level];
                const nextLevel = level - 1;
                const nextLevelRoles = rolesByLevel[nextLevel] || [];

                return currentLevelRoles.map((currentRole) => {
                  const currentIndex = currentLevelRoles.indexOf(currentRole);
                  const currentX = 50 + ((currentIndex - (currentLevelRoles.length - 1) / 2) * 30);
                  const currentY = 30 + (maxLevel - level) * 22;

                  return nextLevelRoles.map((nextRole) => {
                    const nextIndex = nextLevelRoles.indexOf(nextRole);
                    const nextX = 50 + ((nextIndex - (nextLevelRoles.length - 1) / 2) * 30);
                    const nextY = 30 + (maxLevel - nextLevel) * 22;

                    return (
                      <line
                        key={`line-${currentRole.id}-${nextRole.id}`}
                        x1={`${currentX}%`}
                        y1={`${currentY}%`}
                        x2={`${nextX}%`}
                        y2={`${nextY}%`}
                        stroke="rgba(59, 130, 246, 0.3)"
                        strokeWidth="1"
                      />
                    );
                  });
                });
              })
              .flat(2)}

            {/* 从角色到成员的连接线 */}
            {sortedRoles.map((role) => {
              const isExpanded = expandedRoles.has(role.id);
              const members = isExpanded ? getMembersByRoleId(role.id, selectedGroup.id) : [];
              if (!isExpanded || members.length === 0) return null;

              const roleLevel = role.level;
              const roleY = 30 + (maxLevel - roleLevel) * 22;
              const roleIndex = rolesByLevel[roleLevel]?.indexOf(role) || 0;
              const roleX = 50 + ((roleIndex - ((rolesByLevel[roleLevel]?.length || 1) - 1) / 2) * 30);

              return members.map((member, memberIndex) => {
                // 向右展开，计算成员X位置（在角色卡片右侧）
                const memberX = roleX + 15 + (memberIndex * 12); // 15% 是角色卡片宽度的一半，12% 是每个成员卡片的间距
                return (
                  <line
                    key={`line-member-${member.id}`}
                    x1={`${roleX + 15}%`}
                    y1={`${roleY}%`}
                    x2={`${memberX}%`}
                    y2={`${roleY}%`}
                    stroke="rgba(59, 130, 246, 0.3)"
                    strokeWidth="1"
                  />
                );
              });
            })}
          </svg>

          {/* 顶部：权限组 */}
          <div className="absolute top-[2%] left-1/2 -translate-x-1/2 w-72 bg-background-dark border-2 border-primary/50 rounded-lg shadow-lg shadow-primary/10 p-4 z-10">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-base text-text-primary">{selectedGroup.name}</h4>
              <span className="material-symbols-outlined text-sm text-text-secondary cursor-pointer">unfold_more</span>
            </div>
            <div className="flex -space-x-2">
              {(() => {
                const allMembers = getMembersByGroupId(selectedGroup.id);
                const displayedMembers = allMembers.slice(0, 4);
                return displayedMembers.map((member) =>
                  member.avatar ? (
                    <div
                      key={member.id}
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-8 border-2 border-background-dark"
                      style={{ backgroundImage: `url("${member.avatar}")` }}
                    />
                  ) : (
                    <div
                      key={member.id}
                      className="flex items-center justify-center size-8 rounded-full bg-white/10 border-2 border-background-dark text-xs font-bold text-text-secondary"
                    >
                      {member.name.charAt(0)}
                    </div>
                  )
                );
              })()}
              {(() => {
                const allMembers = getMembersByGroupId(selectedGroup.id);
                if (allMembers.length > 4) {
                  return (
                    <div className="flex items-center justify-center size-8 rounded-full bg-white/10 border-2 border-background-dark text-xs font-bold text-text-secondary">
                      +{allMembers.length - 4}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>

            {/* 按层级显示角色 */}
          {Object.keys(rolesByLevel)
            .map(Number)
            .sort((a, b) => b - a)
            .map((level) => {
              const levelRoles = rolesByLevel[level];
              const levelY = 30 + (maxLevel - level) * 22;

              return (
                <div
                  key={`level-${level}`}
                  className="absolute left-0 right-0 flex justify-center gap-6 z-10"
                  style={{ top: `${levelY}%`, transform: 'translateY(-50%)' }}
                >
                  {levelRoles.map((role, roleIndex) => {
                    const isExpanded = expandedRoles.has(role.id);
                    const members = isExpanded ? getMembersByRoleId(role.id, selectedGroup.id) : [];
                    const roleMembers = getMembersByRoleId(role.id, selectedGroup.id);

                    return (
                      <div key={role.id} className="relative flex items-center">
                        {/* 角色卡片 - 固定位置 */}
                        <div
                          className={`w-52 bg-background-dark border rounded-lg p-3 z-10 transition-colors cursor-pointer flex-shrink-0 ${
                            isExpanded ? 'border-primary/50 shadow-lg shadow-primary/10' : 'border-white/20 hover:border-primary/50'
                          }`}
                          onClick={() => {
                            toggleRole(role.id);
                            onRoleClick?.(role);
                          }}
                        >
                          <div className="flex justify-between items-center mb-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-xs text-text-primary truncate">{role.name}</h4>
                              <p className="text-[10px] text-text-secondary">Level {role.level}</p>
                            </div>
                            <span className="material-symbols-outlined text-xs text-text-secondary cursor-pointer flex-shrink-0">
                              {isExpanded ? 'chevron_left' : 'chevron_right'}
                            </span>
                          </div>
                          <div className="flex -space-x-2">
                            {roleMembers.slice(0, 3).map((member) =>
                              member.avatar ? (
                                <div
                                  key={member.id}
                                  className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-7 border-2 border-background-dark"
                                  style={{ backgroundImage: `url("${member.avatar}")` }}
                                />
                              ) : (
                                <div
                                  key={member.id}
                                  className="flex items-center justify-center size-7 rounded-full bg-white/10 border-2 border-background-dark text-[10px] font-bold text-text-secondary"
                                >
                                  {member.name.charAt(0)}
                                </div>
                              )
                            )}
                            {roleMembers.length > 3 && (
                              <div className="flex items-center justify-center size-7 rounded-full bg-white/10 border-2 border-background-dark text-[10px] font-bold text-text-secondary">
                                +{roleMembers.length - 3}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 展开的成员列表 - 绝对定位向右展开 */}
                        {isExpanded && members.length > 0 && (
                          <div className="absolute left-full ml-3 flex flex-row gap-2 items-center z-20">
                            {members.map((member) => (
                              <div
                                key={member.id}
                                className="w-44 bg-background-dark border border-white/20 rounded-lg p-2 cursor-pointer hover:border-primary/50 transition-colors flex-shrink-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onMemberClick?.(member);
                                }}
                              >
                                <div className="flex items-center gap-2">
                                  {member.avatar ? (
                                    <div
                                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-6 border border-background-dark flex-shrink-0"
                                      style={{ backgroundImage: `url("${member.avatar}")` }}
                                    />
                                  ) : (
                                    <div className="flex items-center justify-center size-6 rounded-full bg-white/10 text-[10px] font-bold text-text-secondary flex-shrink-0">
                                      {member.name.charAt(0)}
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[10px] font-medium text-text-primary truncate">{member.name}</p>
                                    <p className="text-[9px] text-text-secondary truncate">{member.email}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

          {/* 右上角：新建角色按钮 */}
          <button
            className="absolute top-2 right-2 flex items-center justify-center gap-1 rounded-lg h-8 px-2 bg-primary text-background-dark text-xs font-bold leading-normal tracking-[0.015em] hover:bg-primary/90 transition-colors z-20"
            onClick={() => {
              // TODO: 打开新建角色对话框
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_circle</span>
            <span className="truncate">New Role</span>
          </button>
        </div>
      </div>
    </div>
  );
}

