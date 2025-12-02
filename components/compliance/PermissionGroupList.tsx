'use client';

import { useState, useMemo } from 'react';
import { PermissionGroup } from '@/lib/types/team-roles';

interface PermissionGroupListProps {
  groups: PermissionGroup[];
  selectedGroupId: string | null;
  onSelectGroup: (group: PermissionGroup) => void;
  onCreateGroup?: () => void;
}

export function PermissionGroupList({
  groups,
  selectedGroupId,
  onSelectGroup,
  onCreateGroup,
}: PermissionGroupListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGroups = useMemo(() => {
    if (!searchQuery) return groups;
    const query = searchQuery.toLowerCase();
    return groups.filter(
      (group) =>
        group.name.toLowerCase().includes(query) ||
        group.description.toLowerCase().includes(query)
    );
  }, [groups, searchQuery]);

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* 搜索框 */}
      <label className="flex flex-col min-w-40 h-11 w-full">
        <div className="flex w-full flex-1 items-stretch rounded-lg h-full border border-border-dark focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/50 transition-all">
          <div className="text-text-secondary flex bg-card-dark items-center justify-center pl-3.5 rounded-l-lg border-r border-border-dark focus-within:border-r-primary/50">
            <span className="material-symbols-outlined text-xl">search</span>
          </div>
          <input
            className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-text-primary focus:outline-0 border-none bg-card-dark h-full placeholder:text-text-secondary px-4 pl-2 text-sm font-normal leading-normal"
            placeholder="Find a permission group..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </label>

      {/* 新建按钮 */}
      {onCreateGroup && (
        <button
          className="flex w-full items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-background-dark gap-2 text-sm font-bold leading-normal tracking-[0.015em] hover:bg-opacity-90 transition-opacity"
          onClick={onCreateGroup}
        >
          <span className="material-symbols-outlined text-xl">add</span>
          <span className="truncate">Add New Group</span>
        </button>
      )}

      {/* 权限组列表 */}
      <div className="flex flex-col gap-4 mt-4 overflow-y-auto flex-1 min-h-0">
        {filteredGroups.map((group) => {
          const isSelected = selectedGroupId === group.id;
          const isActive = group.status === 'active';

          return (
            <div
              key={group.id}
              className={`rounded-lg p-4 cursor-pointer transition-all ${
                isSelected
                  ? 'bg-primary/5 border border-primary/50'
                  : 'bg-card-dark border border-border-dark hover:border-primary/50'
              } ${!isActive ? 'opacity-60' : ''}`}
              onClick={() => onSelectGroup(group)}
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className={`flex items-center justify-center rounded-full size-10 flex-shrink-0 ${
                      isSelected ? 'bg-primary/10 text-primary' : 'bg-card-dark text-text-secondary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-2xl">{group.icon}</span>
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <p className="text-text-primary font-semibold truncate">{group.name}</p>
                    <p className="text-text-secondary text-sm">{group.memberCount} members</p>
                  </div>
                </div>
                <button
                  className="text-text-secondary hover:text-text-primary flex-shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    // TODO: 打开更多选项菜单
                  }}
                >
                  <span className="material-symbols-outlined">more_vert</span>
                </button>
              </div>
              <p className="text-text-secondary text-sm mt-3 line-clamp-2">{group.description}</p>
            </div>
          );
        })}

        {filteredGroups.length === 0 && (
          <div className="text-center py-8">
            <span className="material-symbols-outlined text-text-secondary text-4xl mb-2">search_off</span>
            <p className="text-text-secondary text-sm">No matching permission groups found</p>
          </div>
        )}
      </div>
    </div>
  );
}

