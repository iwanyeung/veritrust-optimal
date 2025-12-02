'use client';

import { DocumentCategory } from '@/lib/types/document';
import { clsx } from 'clsx';

interface DocumentTabsProps {
  activeTab: DocumentCategory;
  onTabChange: (tab: DocumentCategory) => void;
}

const tabs: Array<{ id: DocumentCategory; label: string }> = [
  { id: 'application-documents', label: 'Application Documents' },
  { id: 'signed-contracts', label: 'Signed Contracts' },
  { id: 'signed-questionnaires', label: 'Signed Questionnaires' },
  { id: 'compliance-reports', label: 'Compliance Reports' },
  { id: 'internal-policies', label: 'Internal Policies' },
  { id: 'auditor-files', label: 'Auditor Files' },
  { id: 'internal-licenses', label: 'Internal Licenses' },
];

export function DocumentTabs({ activeTab, onTabChange }: DocumentTabsProps) {
  return (
    <div className="border-b border-[#1E293B] bg-background-dark">
      <div className="flex gap-0 overflow-x-auto">
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={clsx(
                'relative flex items-center justify-center px-5 py-3 whitespace-nowrap transition-all duration-200',
                'rounded-t-lg border-t border-l border-r',
                isActive
                  ? 'bg-card-dark border-[#1E293B] border-b-0 z-10 shadow-lg shadow-black/20 -mb-[1px]'
                  : 'bg-[#0A0F1F] border-[#1E293B] border-b border-b-[#1E293B] hover:bg-[#10172B] z-0',
                index === 0 && 'ml-0',
                index === tabs.length - 1 && 'mr-0'
              )}
            >
              {/* 文件夹图标和标签 */}
              <div className="flex items-center gap-2">
                <span
                  className={clsx(
                    'material-symbols-outlined text-base transition-colors',
                    isActive ? 'text-primary' : 'text-[#94A3B8]'
                  )}
                  style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {isActive ? 'folder_open' : 'folder'}
                </span>
                <p
                  className={clsx(
                    'text-sm font-bold transition-colors',
                    isActive ? 'text-white' : 'text-[#94A3B8]'
                  )}
                >
                  {tab.label}
                </p>
              </div>
              
              {/* 激活状态的底部指示器 */}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary"></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}


