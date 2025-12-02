'use client';

import { Document } from '@/lib/types/document';
import { Card } from '@/components/shared/Card';
import { previewContentMap } from '@/lib/mock/documentPreviews';

interface DocumentPreviewPanelProps {
  document: Document | null;
  onClose?: () => void;
  onDownload?: (document: Document) => void;
  onPrint?: (document: Document) => void;
  onShare?: (document: Document) => void;
}

export function DocumentPreviewPanel({
  document,
  onClose,
  onDownload,
  onPrint,
  onShare,
}: DocumentPreviewPanelProps) {
  if (!document) {
    return (
      <aside className="flex h-full w-96 flex-col border-l border-[#1E293B]">
        <div className="flex flex-shrink-0 items-center justify-between border-b border-[#1E293B] p-6">
          <h2 className="text-lg font-bold text-white">Document Preview</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <span className="material-symbols-outlined text-6xl text-text-secondary mb-4">
              description
            </span>
            <p className="text-text-secondary">Select a document to preview</p>
          </div>
        </div>
      </aside>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <aside className="flex h-full w-96 flex-col border-l border-[#1E293B] bg-background-dark">
      {/* 头部 */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-[#1E293B] p-6">
        <h2 className="text-lg font-bold text-white">Document Preview</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#1E293B] transition-colors"
          >
            <span className="material-symbols-outlined text-xl text-[#94A3B8]">close</span>
          </button>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="flex-shrink-0 border-b border-[#1E293B] p-4">
        <div className="flex items-center gap-2">
          {onDownload && (
            <button
              onClick={() => onDownload(document)}
              className="flex flex-grow items-center justify-center gap-2 rounded-lg bg-[#334155] px-3 py-2 text-sm font-medium text-white hover:bg-[#475569] transition-colors"
            >
              <span className="material-symbols-outlined text-base">download</span>
              <span>Download</span>
            </button>
          )}
          {onPrint && (
            <button
              onClick={() => onPrint(document)}
              className="flex flex-grow items-center justify-center gap-2 rounded-lg bg-[#334155] px-3 py-2 text-sm font-medium text-white hover:bg-[#475569] transition-colors"
            >
              <span className="material-symbols-outlined text-base">print</span>
              <span>Print</span>
            </button>
          )}
          {onShare && (
            <button
              onClick={() => onShare(document)}
              className="flex flex-grow items-center justify-center gap-2 rounded-lg bg-[#334155] px-3 py-2 text-sm font-medium text-white hover:bg-[#475569] transition-colors"
            >
              <span className="material-symbols-outlined text-base">share</span>
              <span>Share</span>
            </button>
          )}
        </div>
      </div>

      {/* 预览内容 */}
      <div className="flex-1 overflow-y-auto">
        {/* 文档预览图 */}
        <div className="bg-[#0A0F1F] p-4">
          <div className="aspect-[4/3] w-full bg-container-dark rounded-lg flex items-center justify-center overflow-hidden">
            {/* 显示完整预览图片 */}
            {previewContentMap[document.id] ? (
              <div className="w-full h-full bg-white rounded flex flex-col items-center justify-center p-4 shadow-lg">
                {/* 模拟 PDF 文档预览 */}
                <div className="w-full h-full bg-gradient-to-b from-gray-50 to-gray-100 rounded border border-gray-200 p-6 flex flex-col">
                  {/* PDF 头部 */}
                  <div className="border-b-2 border-gray-300 pb-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                    <h3 className="text-lg font-bold text-gray-800">{previewContentMap[document.id].title}</h3>
                    <p className="text-sm text-gray-600">{previewContentMap[document.id].subtitle}</p>
                  </div>
                  
                  {/* PDF 内容区域 */}
                  <div className="flex-1 space-y-3 overflow-y-auto">
                    {previewContentMap[document.id].sections.map((section, sectionIndex) => (
                      <div key={sectionIndex} className="bg-white p-3 rounded border border-gray-200">
                        <p className="text-xs text-gray-700 font-semibold mb-1">{section.title}</p>
                        {section.content.map((item, itemIndex) => (
                          <p key={itemIndex} className="text-xs text-gray-600">
                            {item.label}: {item.value}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                  
                  {/* PDF 页脚 */}
                  {previewContentMap[document.id].footer && (
                    <div className="mt-4 pt-3 border-t border-gray-200 text-center">
                      <p className="text-xs text-gray-500">{previewContentMap[document.id].footer}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <span className="material-symbols-outlined text-6xl text-text-secondary">
                {document.fileExtension === 'pdf' ? 'picture_as_pdf' : 'description'}
              </span>
            )}
          </div>
        </div>

        {/* 文档信息 */}
        <div className="p-6">
          <h3 className="text-xl font-bold text-white mb-4">{document.name}</h3>

          {/* 详细信息 */}
          <div className="space-y-3 border-y border-[#1E293B] py-4">
            <div className="flex justify-between text-sm">
              <span className="text-[#94A3B8]">Upload Date</span>
              <span className="font-medium text-white">{formatDate(document.uploadedAt)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#94A3B8]">File Size</span>
              <span className="font-medium text-white">{formatSize(document.size)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#94A3B8]">Owner</span>
              <span className="font-medium text-white">{document.owner}</span>
            </div>
          </div>

          {/* AI分类信息 */}
          {document.aiClassification && (
            <div className="mt-4">
              <h4 className="mb-2 text-sm font-semibold text-white">AI Classification</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#94A3B8]">Category</span>
                  <span className="font-medium text-white capitalize">
                    {document.aiClassification.category.replace(/-/g, ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#94A3B8]">Confidence</span>
                  <span className="font-medium text-white">
                    {(document.aiClassification.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                {document.aiClassification.reasoning.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-[#94A3B8] mb-1">Reasoning:</p>
                    <ul className="list-disc list-inside text-xs text-text-secondary space-y-1">
                      {document.aiClassification.reasoning.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 版本历史 */}
          {document.versionHistory && document.versionHistory.length > 0 && (
            <div className="mt-4">
              <h4 className="mb-3 text-sm font-semibold text-white">Version History</h4>
              <div className="space-y-3">
                {document.versionHistory.map((version, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-white">
                        Version {version.version}
                        {index === 0 && ' (Current)'}
                      </p>
                      <p className="text-xs text-[#94A3B8]">Modified by {version.modifiedBy}</p>
                    </div>
                    <p className="text-xs text-[#94A3B8]">{formatDate(version.modifiedAt)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

