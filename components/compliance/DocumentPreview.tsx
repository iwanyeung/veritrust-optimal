'use client';

import { Card } from '@/components/shared/Card';

interface DocumentData {
  file?: File;
  templateId?: string;
  name: string;
  type: 'upload' | 'template';
}

interface DocumentPreviewProps {
  document: DocumentData | null;
}

export function DocumentPreview({ document }: DocumentPreviewProps) {
  if (!document) {
    return (
      <Card className="p-4 h-full">
        <div className="bg-container-dark w-full h-[800px] rounded-lg flex items-center justify-center">
          <div className="text-center">
            <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">
              description
            </span>
            <p className="text-text-secondary">Document Preview Area</p>
            <p className="text-text-secondary text-sm mt-2">
              Select a template or upload a document to preview
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const getPreviewUrl = () => {
    if (document.type === 'upload' && document.file) {
      return URL.createObjectURL(document.file);
    }
    return null;
  };

  const previewUrl = getPreviewUrl();

  return (
    <Card className="p-4 h-full">
      <div className="bg-container-dark w-full h-[800px] rounded-lg flex flex-col">
        <div className="p-4 border-b border-border-dark">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">description</span>
            <div>
              <p className="text-text-primary font-medium">{document.name}</p>
              <p className="text-text-secondary text-sm">
                {document.type === 'upload' ? 'Uploaded Document' : 'Template Document'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-4">
          {document.type === 'upload' && previewUrl ? (
            <iframe
              src={previewUrl}
              className="w-full h-full border-0"
              title="Document Preview"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">
                  description
                </span>
                <p className="text-text-primary font-medium mb-2">{document.name}</p>
                <p className="text-text-secondary text-sm">
                  {document.type === 'template'
                    ? 'Template preview will be displayed here'
                    : 'Document preview will be displayed here'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

