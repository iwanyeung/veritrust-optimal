'use client';

import { Document } from '@/lib/types/document';
import { DocumentCard } from './DocumentCard';

interface DocumentGridProps {
  documents: Document[];
  selectedIds?: Set<string>;
  onSelect?: (id: string, selected: boolean) => void;
  onDocumentClick?: (document: Document) => void;
  onShare?: (document: Document) => void;
  onDownload?: (document: Document) => void;
  onDelete?: (document: Document) => void;
  emptyMessage?: string;
}

export function DocumentGrid({
  documents,
  selectedIds = new Set(),
  onSelect,
  onDocumentClick,
  onShare,
  onDownload,
  onDelete,
  emptyMessage = 'No documents found',
}: DocumentGridProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="material-symbols-outlined text-6xl text-text-secondary mb-4">
          description
        </span>
        <p className="text-text-secondary text-lg">{emptyMessage}</p>
        <p className="text-text-secondary text-sm mt-2">
          Upload documents to get started
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {documents.map((document) => (
        <DocumentCard
          key={document.id}
          document={document}
          isSelected={selectedIds.has(document.id)}
          onSelect={onSelect}
          onClick={onDocumentClick}
          onShare={onShare}
          onDownload={onDownload}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

