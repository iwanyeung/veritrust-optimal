'use client';

import { useState } from 'react';
import { Member, WorkloadStatus } from '@/lib/types/team-roles';

interface WorkloadOverviewProps {
  members: Member[];
  onMemberClick?: (member: Member) => void;
}

export function WorkloadOverview({ members, onMemberClick }: WorkloadOverviewProps) {
  const [expandedMember, setExpandedMember] = useState<string | null>(null);

  const getWorkloadStatus = (workload: number): WorkloadStatus => {
    if (workload < 50) return 'underutilized';
    if (workload < 85) return 'optimal';
    return 'overloaded';
  };

  const getWorkloadColor = (status: WorkloadStatus) => {
    switch (status) {
      case 'underutilized':
        return 'bg-green-500';
      case 'optimal':
        return 'bg-yellow-500';
      case 'overloaded':
        return 'bg-red-500';
    }
  };

  const getWorkloadTextColor = (status: WorkloadStatus) => {
    switch (status) {
      case 'underutilized':
        return 'text-green-400';
      case 'optimal':
        return 'text-yellow-400';
      case 'overloaded':
        return 'text-red-400';
    }
  };

  const toggleMember = (memberId: string) => {
    setExpandedMember(expandedMember === memberId ? null : memberId);
  };

  // 按工作负载排序
  const sortedMembers = [...members].sort((a, b) => b.workload - a.workload);

  return (
    <div className="flex flex-col bg-card-dark rounded-xl border border-border-dark overflow-hidden h-full min-h-0">
      <div className="px-4 py-3 border-b border-border-dark flex justify-between items-center flex-shrink-0">
        <h3 className="text-text-primary text-base font-bold leading-tight">Workload Overview</h3>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-green-500"></div>
            <p className="text-text-secondary">Underutilized</p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-yellow-500"></div>
            <p className="text-text-secondary">Optimal</p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-red-500"></div>
            <p className="text-text-secondary">Overloaded</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col flex-1 p-4">
        <div className="space-y-2 overflow-y-auto max-h-[400px]">
          {sortedMembers.map((member) => {
            const status = getWorkloadStatus(member.workload);
            const isExpanded = expandedMember === member.id;
            const hasTasks = member.assignedTasks.length > 0;

            return (
              <div key={member.id} className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  {member.avatar ? (
                    <div
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 flex-shrink-0"
                      style={{ backgroundImage: `url("${member.avatar}")` }}
                    />
                  ) : (
                    <div className="flex items-center justify-center size-10 rounded-full bg-white/10 flex-shrink-0">
                      <span className="text-text-secondary text-sm font-bold">
                        {member.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-sm font-medium text-text-primary truncate">{member.name}</p>
                      <p className={`text-xs font-semibold ${getWorkloadTextColor(status)}`}>
                        {member.workload}%
                      </p>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1.5">
                      <div
                        className={`${getWorkloadColor(status)} h-1.5 rounded-full transition-all duration-300`}
                        style={{ width: `${member.workload}%` }}
                      />
                    </div>
                  </div>
                  <button
                    className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
                    onClick={() => toggleMember(member.id)}
                  >
                    <span className="material-symbols-outlined">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                </div>

                {/* 展开的任务详情 */}
                {isExpanded && (
                  <div className="pl-12 pr-6 py-2">
                    <div className="border-t border-white/10 pt-3 mt-1">
                      <p className="text-xs text-text-secondary mb-3 font-medium">
                        Assigned Tasks ({member.assignedTasks.length})
                      </p>
                      {hasTasks ? (
                        <div className="space-y-2 text-xs">
                          {member.assignedTasks.map((task) => {
                            const priorityColors = {
                              low: 'bg-green-500/20 text-green-400',
                              medium: 'bg-yellow-500/20 text-yellow-400',
                              high: 'bg-red-500/20 text-red-400',
                            };

                            return (
                              <div key={task.id} className="flex justify-between items-center">
                                <p className="text-text-primary truncate">{task.title}</p>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                    priorityColors[task.priority]
                                  }`}
                                >
                                  {task.priority === 'high'
                                    ? 'High Priority'
                                    : task.priority === 'medium'
                                    ? 'Medium'
                                    : 'Low Priority'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-text-secondary">No assigned tasks</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {sortedMembers.length === 0 && (
            <div className="text-center py-8">
              <span className="material-symbols-outlined text-text-secondary text-4xl mb-2">group</span>
              <p className="text-text-secondary text-sm">No members</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

