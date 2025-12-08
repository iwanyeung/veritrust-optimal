'use client';

import { Document } from '@/lib/types/document';
import { clsx } from 'clsx';
import { ocrContentMap } from '@/lib/mock/documentPreviews';

interface DocumentCardProps {
  document: Document;
  isSelected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
  onClick?: (document: Document) => void;
  onShare?: (document: Document) => void;
  onDownload?: (document: Document) => void;
  onDelete?: (document: Document) => void;
}

const statusConfig: Record<Document['status'], { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-blue-500/20 text-blue-400' },
  'in-review': { label: 'In Review', className: 'bg-orange-500/20 text-orange-400' },
  approved: { label: 'Approved', className: 'bg-green-500/20 text-green-400' },
  archived: { label: 'Archived', className: 'bg-[#334155] text-white' },
};

const typeIcons: Record<Document['type'], string> = {
  contract: 'description',
  report: 'description',
  policy: 'description',
  certificate: 'verified',
  questionnaire: 'quiz',
  license: 'verified',
  other: 'description',
};

export function DocumentCard({
  document,
  isSelected = false,
  onSelect,
  onClick,
  onShare,
  onDownload,
  onDelete,
}: DocumentCardProps) {
  const status = statusConfig[document.status];
  const icon = typeIcons[document.type] || 'description';

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div
      className={clsx(
        'group relative cursor-pointer rounded-xl border-2 bg-card-dark transition-all duration-200',
        isSelected
          ? 'border-primary'
          : 'border-transparent hover:border-primary/50'
      )}
      onClick={() => onClick?.(document)}
    >
      {/* 拖拽指示器 */}
      <div className="absolute right-3 top-3 z-10 opacity-0 transition-opacity group-hover:opacity-100">
        <span className="material-symbols-outlined text-2xl text-white">drag_indicator</span>
      </div>

      {/* 预览区域 - 显示 AI OCR 提取的核心内容 */}
      <div className="aspect-[4/3] w-full rounded-t-lg bg-container-dark p-2 sm:p-3 md:p-4 flex items-center justify-center overflow-hidden relative">
        {/* 显示 AI OCR 提取的核心内容摘要 */}
        {ocrContentMap[document.id] ? (
          <div className="w-full h-full flex flex-col justify-center p-1.5 sm:p-2 md:p-3">
            {/* AI OCR 提取内容标签 */}
            <div className="flex items-center gap-1 sm:gap-2 mb-1.5 sm:mb-2 md:mb-3 flex-shrink-0">
              <span className="material-symbols-outlined text-primary text-xs sm:text-sm">auto_awesome</span>
              <span className="text-[10px] sm:text-xs font-semibold text-primary">AI OCR Extracted</span>
            </div>
            
            {/* 核心内容摘要 */}
            <div className="space-y-1 sm:space-y-1.5 md:space-y-2 flex-1 overflow-y-auto min-h-0">
              {ocrContentMap[document.id].items.map((item, index) => (
                <div key={index} className="bg-primary/10 border border-primary/20 rounded-lg p-1.5 sm:p-2 md:p-2.5">
                  <p className="text-[10px] sm:text-xs font-semibold text-primary mb-1 sm:mb-1.5">{item.label}</p>
                  {Array.isArray(item.value) ? (
                    item.value.map((val, i) => (
                      <p key={i} className="text-[10px] sm:text-xs text-text-primary leading-tight">{val}</p>
                    ))
                  ) : (
                    <p className="text-[10px] sm:text-xs text-text-primary leading-tight">{item.value}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <span className={clsx('material-symbols-outlined text-6xl text-text-secondary', icon === 'picture_as_pdf' && 'text-red-400')}>
            {document.fileExtension === 'pdf' ? 'picture_as_pdf' : icon}
          </span>
        )}
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        <h4 className="truncate font-semibold text-white text-sm mb-1">{document.name}</h4>
        <p className="text-xs text-text-secondary mb-3">Modified: {formatDate(document.modifiedAt)}</p>

        {/* AI分类标签 */}
        {document.aiClassification && (
          <div className="mb-3 flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs bg-primary/10 text-primary border border-primary/20">
              AI: {document.aiClassification.category.replace(/-/g, ' ')}
            </span>
            {document.aiClassification.confidence < 0.8 && (
              <span className="text-xs text-text-secondary">
                {(document.aiClassification.confidence * 100).toFixed(0)}% confidence
              </span>
            )}
          </div>
        )}

        {/* 状态和操作按钮 */}
        <div className="flex items-center justify-between">
          <span className={clsx('rounded-full px-2.5 py-0.5 text-xs font-medium', status.className)}>
            {status.label}
          </span>
          <div className="flex gap-1 text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onShare?.(document);
              }}
              className="hover:text-primary transition-colors p-1"
              title="Share"
            >
              <span className="material-symbols-outlined text-lg">share</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDownload?.(document);
              }}
              className="hover:text-primary transition-colors p-1"
              title="Download"
            >
              <span className="material-symbols-outlined text-lg">download</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(document);
              }}
              className="hover:text-alert transition-colors p-1"
              title="Delete"
            >
              <span className="material-symbols-outlined text-lg">delete</span>
            </button>
          </div>
        </div>
      </div>

      {/* 选择复选框 */}
      {onSelect && (
        <div
          className="absolute left-3 top-3 z-10"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(document.id, !isSelected);
          }}
        >
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => {}}
            className="h-4 w-4 rounded border border-border-dark bg-card-dark accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background-dark cursor-pointer transition-all hover:border-primary/50 checked:bg-primary checked:border-primary"
            style={{ accentColor: '#00FF85' }}
          />
        </div>
      )}
    </div>
  );
}

