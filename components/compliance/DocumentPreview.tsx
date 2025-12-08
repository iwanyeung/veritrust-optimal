'use client';

import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/shared/Card';
import type { DocumentData, Recipient, FieldType } from '@/app/compliance/e-signature/new/page';

interface DocumentPreviewProps {
  document: DocumentData | null;
  recipients?: Recipient[];
  onPlaceField?: (page: number, x: number, y: number) => void;
  activeRecipientId?: string | null;
  placingFieldType?: FieldType | null;
  onUpdateFieldValue?: (recipientId: string, fieldId: string, value: string) => void;
  onUpdateFieldPosition?: (recipientId: string, fieldId: string, x: number, y: number) => void;
}

const FIELD_ICONS: Record<FieldType, string> = {
  signature: 'draw',
  date: 'calendar_today',
  stamp: 'verified',
  text: 'text_fields',
  title: 'badge',
  company: 'business',
  email: 'email',
};

const FIELD_LABELS: Record<FieldType, string> = {
  signature: 'Signature',
  date: 'Date',
  stamp: 'Stamp',
  text: 'Text',
  title: 'Title',
  company: 'Company',
  email: 'Email',
};

export function DocumentPreview({
  document,
  recipients = [],
  onPlaceField,
  activeRecipientId,
  placingFieldType,
  onUpdateFieldValue,
  onUpdateFieldPosition,
}: DocumentPreviewProps) {
  console.log('=== DocumentPreview Render ===');
  console.log('recipients count:', recipients?.length);
  console.log('onUpdateFieldValue exists?', !!onUpdateFieldValue);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [editingField, setEditingField] = useState<{ recipientId: string; fieldId: string } | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [draggingField, setDraggingField] = useState<{ recipientId: string; fieldId: string; startX: number; startY: number; fieldStartX: number; fieldStartY: number } | null>(null);
  
  console.log('Current editingField:', editingField);

  useEffect(() => {
    if (document?.type === 'upload' && document.file) {
      const url = URL.createObjectURL(document.file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [document]);

  useEffect(() => {
    setIsPlacing(activeRecipientId !== null && placingFieldType !== null);
  }, [activeRecipientId, placingFieldType]);

  // Handle dragging
  useEffect(() => {
    if (!draggingField) return;

    console.log('Dragging started for:', draggingField);

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current || !onUpdateFieldPosition) {
        console.log('Cannot drag - missing containerRef or onUpdateFieldPosition');
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      // Clamp values between 0 and 100
      const clampedX = Math.max(0, Math.min(100, x));
      const clampedY = Math.max(0, Math.min(100, y));

      console.log('Moving to:', clampedX, clampedY);
      onUpdateFieldPosition(draggingField.recipientId, draggingField.fieldId, clampedX, clampedY);
    };

    const handleMouseUp = () => {
      console.log('Dragging ended');
      setDraggingField(null);
    };

    window.document.addEventListener('mousemove', handleMouseMove);
    window.document.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.document.removeEventListener('mousemove', handleMouseMove);
      window.document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingField, onUpdateFieldPosition]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Don't handle click if clicking on a field marker
    if ((e.target as HTMLElement).closest('.field-marker')) {
      return;
    }
    
    if (!isPlacing || !onPlaceField || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // For now, assume page 1. In a real implementation, you'd calculate the page based on scroll position
    const page = 1;
    
    onPlaceField(page, x, y);
  };

  const getCursorStyle = () => {
    if (!isPlacing || !placingFieldType) return 'default';
    return 'crosshair';
  };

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

  return (
    <Card className="p-4 h-full" style={{ minWidth: '0', width: '100%' }}>
      <div className="bg-container-dark w-full h-[800px] rounded-lg flex flex-col relative overflow-hidden" style={{ minWidth: '0', width: '100%' }}>
        {/* Header */}
        <div className="p-4 border-b border-border-dark flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3" style={{ minWidth: '0', flex: '1' }}>
              <span className="material-symbols-outlined text-primary flex-shrink-0">description</span>
              <div style={{ minWidth: '0', width: '100%' }}>
                <p className="text-text-primary font-medium" style={{ width: '100%', minWidth: '0' }}>{document.name}</p>
                <p className="text-text-secondary text-sm" style={{ width: '100%', minWidth: '0' }}>
                  {document.type === 'upload' ? 'Uploaded Document' : 'Template Document'}
                </p>
              </div>
            </div>
            {isPlacing && placingFieldType && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/20 border border-primary/50">
                <span className="material-symbols-outlined text-primary text-lg">
                  {FIELD_ICONS[placingFieldType]}
                </span>
                <span className="text-primary text-sm font-medium">
                  Click to place {FIELD_LABELS[placingFieldType]}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Document Canvas */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto relative bg-gray-100"
          style={{ cursor: getCursorStyle(), minWidth: '0', width: '100%' }}
          onClick={handleCanvasClick}
        >
          {/* PDF Preview (for uploaded files) */}
          {document.type === 'upload' && previewUrl ? (
            <div className="relative w-full min-h-full">
              <iframe
                src={previewUrl}
                className="w-full h-full border-0 pointer-events-none"
                title="Document Preview"
                style={{ minHeight: '800px' }}
              />
              
              {/* Field Markers Overlay */}
              <div className="absolute inset-0">
                {recipients.map((recipient) =>
                  recipient.fields.map((field) => {
                    const isEditable = field.type === 'text' || field.type === 'title' || field.type === 'company';
                    const isEditing = editingField?.recipientId === recipient.id && editingField?.fieldId === field.id;
                    
                    console.log('Rendering field:', field.id, 'Type:', field.type, 'Value:', field.value, 'IsEditable:', isEditable);
                    
                    return (
                      <div
                        key={field.id}
                        className="field-marker absolute transform -translate-x-1/2 -translate-y-1/2 z-50"
                        style={{
                          left: `${field.x}%`,
                          top: `${field.y}%`,
                          pointerEvents: 'auto',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        {isEditing && isEditable ? (
                          <div
                            className="flex flex-col items-center gap-1 p-2 rounded-lg border-2 shadow-lg min-w-[200px] bg-card-dark"
                            style={{
                              backgroundColor: `${recipient.color}30`,
                              borderColor: recipient.color,
                              zIndex: 1000,
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <input
                              type="text"
                              value={editingValue}
                              onChange={(e) => {
                                // Only update local state, don't save yet
                                console.log('Input onChange:', e.target.value);
                                setEditingValue(e.target.value);
                              }}
                              onBlur={(e) => {
                                console.log('onBlur - saving value:', editingValue);
                                // Save the value before closing
                                const trimmedValue = editingValue.trim();
                                if (onUpdateFieldValue && trimmedValue) {
                                  console.log('Calling onUpdateFieldValue with:', recipient.id, field.id, trimmedValue);
                                  onUpdateFieldValue(recipient.id, field.id, trimmedValue);
                                }
                                // Small delay to allow state to update
                                setTimeout(() => {
                                  setEditingField(null);
                                  setEditingValue('');
                                }, 150);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const trimmedValue = editingValue.trim();
                                  console.log('Enter key - saving value:', trimmedValue);
                                  if (onUpdateFieldValue && trimmedValue) {
                                    console.log('Calling onUpdateFieldValue with:', recipient.id, field.id, trimmedValue);
                                    onUpdateFieldValue(recipient.id, field.id, trimmedValue);
                                    // Wait for state to update before closing
                                    setTimeout(() => {
                                      setEditingField(null);
                                      setEditingValue('');
                                    }, 150);
                                  }
                                }
                                if (e.key === 'Escape') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setEditingValue(field.value || '');
                                  setEditingField(null);
                                }
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                              onMouseDown={(e) => {
                                e.stopPropagation();
                              }}
                              onFocus={(e) => {
                                e.stopPropagation();
                              }}
                              autoFocus
                              className="w-full bg-background-dark border border-primary rounded px-2 py-1 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
                              placeholder={`Enter ${FIELD_LABELS[field.type].toLowerCase()}...`}
                              style={{ zIndex: 1001 }}
                            />
                            <span className="text-xs text-text-secondary">
                              Press Enter to save, Esc to cancel
                            </span>
                          </div>
                        ) : (
                          <div
                            className="flex flex-col items-center gap-1 p-2 rounded-lg border-2 shadow-lg hover:border-primary/80 transition-colors select-none"
                            style={{
                              backgroundColor: `${recipient.color}20`,
                              borderColor: recipient.color,
                              cursor: draggingField?.fieldId === field.id ? 'grabbing' : 'grab',
                              userSelect: 'none',
                              WebkitUserSelect: 'none',
                            }}
                            onMouseDown={(e) => {
                              // Start dragging with left mouse button
                              console.log('DIV onMouseDown triggered, button:', e.button, 'target:', e.target);
                              if (e.button === 0) {
                                e.preventDefault();
                                e.stopPropagation();
                                console.log('Starting drag for field:', field.id, 'recipient:', recipient.id);
                                console.log('onUpdateFieldPosition exists?', !!onUpdateFieldPosition);
                                setDraggingField({
                                  recipientId: recipient.id,
                                  fieldId: field.id,
                                  startX: e.clientX,
                                  startY: e.clientY,
                                  fieldStartX: field.x,
                                  fieldStartY: field.y,
                                });
                              }
                            }}
                            onDoubleClick={(e) => {
                              // Double-click to edit (only for editable fields)
                              e.stopPropagation();
                              console.log('Field marker double-clicked! isEditable:', isEditable, 'field:', field);
                              if (isEditable) {
                                console.log('Setting editing mode for field:', field.id, 'with value:', field.value);
                                setEditingValue(field.value || '');
                                setEditingField({ recipientId: recipient.id, fieldId: field.id });
                              }
                            }}
                            title={isEditable ? `Drag to move, double-click to edit ${FIELD_LABELS[field.type].toLowerCase()}` : `Drag to move ${FIELD_LABELS[field.type].toLowerCase()}`}
                          >
                            <span
                              className="material-symbols-outlined text-2xl pointer-events-none"
                              style={{ color: recipient.color }}
                            >
                              {FIELD_ICONS[field.type]}
                            </span>
                            <span
                              className="text-xs font-medium px-2 py-0.5 rounded pointer-events-none"
                              style={{
                                backgroundColor: recipient.color,
                                color: '#0A0F1F',
                              }}
                            >
                              {FIELD_LABELS[field.type]}
                            </span>
                            {isEditable && (
                              field.value ? (
                                <div className="w-full px-2 py-1 mt-1 bg-background-dark/50 rounded border border-border-dark max-w-[200px] pointer-events-none">
                                  <span className="text-xs text-text-primary break-words block">
                                    "{field.value}"
                                  </span>
                                </div>
                              ) : (
                                <span className="text-xs text-text-secondary italic pointer-events-none">
                                  (No content)
                                </span>
                              )
                            )}
                            <span className="text-xs text-text-secondary pointer-events-none">
                              {recipient.name || `Recipient ${recipients.indexOf(recipient) + 1}`}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            /* Template Preview Placeholder */
            <div className="flex items-center justify-center h-full p-8 w-full">
              <div className="text-center w-full" style={{ maxWidth: '100%', minWidth: '0' }}>
                <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">
                  description
                </span>
                <p className="text-text-primary font-medium mb-2" style={{ width: '100%', minWidth: '0' }}>{document.name}</p>
                <p className="text-text-secondary text-sm mb-6" style={{ width: '100%', minWidth: '0' }}>
                  {document.type === 'template'
                    ? 'Template preview will be displayed here'
                    : 'Document preview will be displayed here'}
                </p>
                
                {/* Mock Document Canvas for Template Mode */}
                <div className="bg-white rounded-lg shadow-lg p-8 min-h-[400px] relative w-full" style={{ maxWidth: '100%', minWidth: '0' }}>
                  <div className="text-gray-800 space-y-4" style={{ width: '100%', minWidth: '0' }}>
                    <h2 className="text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>Sample Document</h2>
                    <p className="text-gray-600" style={{ width: '100%', minWidth: '0' }}>
                      This is a preview of the template. Click anywhere on this area to place fields.
                    </p>
                    <div className="mt-8 space-y-2" style={{ width: '100%', minWidth: '0' }}>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                  </div>

                  {/* Field Markers Overlay for Template */}
                  <div className="absolute inset-0 pointer-events-none">
                    {recipients.map((recipient) =>
                      recipient.fields.map((field) => {
                        const isEditable = field.type === 'text' || field.type === 'title' || field.type === 'company';
                        const isEditing = editingField?.recipientId === recipient.id && editingField?.fieldId === field.id;
                        
                        return (
                          <div
                            key={field.id}
                            className="field-marker absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto z-50"
                            style={{
                              left: `${field.x}%`,
                              top: `${field.y}%`,
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            {isEditing && isEditable ? (
                              <div
                                className="flex flex-col items-center gap-1 p-2 rounded-lg border-2 shadow-lg min-w-[200px] bg-card-dark"
                                style={{
                                  backgroundColor: `${recipient.color}30`,
                                  borderColor: recipient.color,
                                  zIndex: 1000,
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                }}
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                }}
                              >
                                <input
                                  type="text"
                                  value={editingValue}
                                  onChange={(e) => {
                                    const newValue = e.target.value;
                                    setEditingValue(newValue);
                                    if (onUpdateFieldValue) {
                                      onUpdateFieldValue(recipient.id, field.id, newValue);
                                    }
                                  }}
                                  onBlur={(e) => {
                                    // Save the value before closing
                                    if (onUpdateFieldValue && editingValue.trim() && editingValue.trim() !== (field.value || '').trim()) {
                                      onUpdateFieldValue(recipient.id, field.id, editingValue.trim());
                                    }
                                    // Small delay to allow onClick to fire first
                                    setTimeout(() => {
                                      setEditingField(null);
                                      setEditingValue('');
                                    }, 200);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (onUpdateFieldValue && editingValue.trim()) {
                                        onUpdateFieldValue(recipient.id, field.id, editingValue.trim());
                                      }
                                      // Wait a bit for state to update before closing
                                      setTimeout(() => {
                                        setEditingField(null);
                                        setEditingValue('');
                                      }, 100);
                                    }
                                    if (e.key === 'Escape') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setEditingValue(field.value || '');
                                      setEditingField(null);
                                    }
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                  }}
                                  onMouseDown={(e) => {
                                    e.stopPropagation();
                                  }}
                                  onFocus={(e) => {
                                    e.stopPropagation();
                                  }}
                                  autoFocus
                                  className="w-full bg-background-dark border border-primary rounded px-2 py-1 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
                                  placeholder={`Enter ${FIELD_LABELS[field.type].toLowerCase()}...`}
                                  style={{ zIndex: 1001 }}
                                />
                                <span className="text-xs text-text-secondary">
                                  Press Enter to save, Esc to cancel
                                </span>
                              </div>
                            ) : (
                              <div
                                className="flex flex-col items-center gap-1 p-2 rounded-lg border-2 shadow-lg cursor-pointer hover:border-primary/80 transition-colors"
                                style={{
                                  backgroundColor: `${recipient.color}20`,
                                  borderColor: recipient.color,
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (isEditable) {
                                    setEditingValue(field.value || '');
                                    setEditingField({ recipientId: recipient.id, fieldId: field.id });
                                  }
                                }}
                                title={isEditable ? `Click to edit ${FIELD_LABELS[field.type].toLowerCase()}` : FIELD_LABELS[field.type]}
                              >
                                <span
                                  className="material-symbols-outlined text-2xl"
                                  style={{ color: recipient.color }}
                                >
                                  {FIELD_ICONS[field.type]}
                                </span>
                                <span
                                  className="text-xs font-medium px-2 py-0.5 rounded"
                                  style={{
                                    backgroundColor: recipient.color,
                                    color: '#0A0F1F',
                                  }}
                                >
                                  {FIELD_LABELS[field.type]}
                                </span>
                                {isEditable && (
                                  field.value ? (
                                    <div className="w-full px-2 py-1 mt-1 bg-background-dark/50 rounded border border-border-dark max-w-[200px]">
                                      <span className="text-xs text-text-primary break-words block">
                                        "{field.value}"
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-text-secondary italic">
                                      (No content)
                                    </span>
                                  )
                                )}
                                <span className="text-xs text-text-secondary">
                                  {recipient.name || `Recipient ${recipients.indexOf(recipient) + 1}`}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Placing Mode Indicator */}
          {isPlacing && placingFieldType && (
            <div className="absolute top-4 right-4 z-10 pointer-events-none">
              <div className="bg-background-dark/90 backdrop-blur-sm border border-primary rounded-lg p-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-xl animate-pulse">
                    {FIELD_ICONS[placingFieldType]}
                  </span>
                  <div>
                    <p className="text-text-primary text-sm font-medium">
                      Placing {FIELD_LABELS[placingFieldType]}
                    </p>
                    <p className="text-text-secondary text-xs">
                      Click on the document to place
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
