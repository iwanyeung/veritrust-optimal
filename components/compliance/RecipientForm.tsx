'use client';

import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/shared/Card';
import type { Recipient, Field, FieldType } from '@/app/compliance/e-signature/new/page';

interface RecipientFormProps {
  recipients: Recipient[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onChange: (id: string, updates: Partial<Recipient>) => void;
  signingOrder: boolean;
  onSigningOrderChange: (enabled: boolean) => void;
  onAddField: (recipientId: string, fieldType: FieldType) => void;
  onRemoveField: (recipientId: string, fieldId: string) => void;
  activeRecipientId: string | null;
  placingFieldType: FieldType | null;
  onCancelPlacing: () => void;
  templateRoles?: string[];
  subject: string;
  message: string;
  onSubjectChange: (value: string) => void;
  onMessageChange: (value: string) => void;
}

const FIELD_TYPES: { type: FieldType; label: string; icon: string }[] = [
  { type: 'signature', label: 'Signature', icon: 'draw' },
  { type: 'date', label: 'Date', icon: 'calendar_today' },
  { type: 'stamp', label: 'Stamp', icon: 'verified' },
  { type: 'text', label: 'Text', icon: 'text_fields' },
  { type: 'title', label: 'Title', icon: 'badge' },
  { type: 'company', label: 'Company', icon: 'business' },
  { type: 'email', label: 'Email', icon: 'email' },
];

const getFieldTypeLabel = (type: FieldType): string => {
  return FIELD_TYPES.find((f) => f.type === type)?.label || type;
};

const getFieldTypeIcon = (type: FieldType): string => {
  return FIELD_TYPES.find((f) => f.type === type)?.icon || 'help';
};

export function RecipientForm({
  recipients,
  onAdd,
  onRemove,
  onChange,
  signingOrder,
  onSigningOrderChange,
  onAddField,
  onRemoveField,
  activeRecipientId,
  placingFieldType,
  onCancelPlacing,
  templateRoles,
  subject,
  message,
  onSubjectChange,
  onMessageChange,
}: RecipientFormProps) {
  const [expandedRecipients, setExpandedRecipients] = useState<Set<string>>(
    new Set(recipients.map((r) => r.id))
  );
  const [showMessageSection, setShowMessageSection] = useState(false);
  const [openRoleDropdowns, setOpenRoleDropdowns] = useState<Set<string>>(new Set());
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      Object.keys(dropdownRefs.current).forEach((id) => {
        const dropdownRef = dropdownRefs.current[id];
        if (dropdownRef && !dropdownRef.contains(event.target as Node)) {
          const newOpen = new Set(openRoleDropdowns);
          newOpen.delete(id);
          setOpenRoleDropdowns(newOpen);
        }
      });
    };

    if (openRoleDropdowns.size > 0) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openRoleDropdowns]);

  const toggleRecipient = (id: string) => {
    const newExpanded = new Set(expandedRecipients);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRecipients(newExpanded);
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-2">
          Add Recipients
        </h3>
        <p className="text-text-secondary text-sm mb-4">
          Add one or more recipients to this document. You can set a signing order if needed.
        </p>
        <label className="flex items-center space-x-3 cursor-pointer mb-6">
          <input
            type="checkbox"
            checked={signingOrder}
            onChange={(e) => onSigningOrderChange(e.target.checked)}
            className="h-5 w-5 rounded border border-border-dark bg-card-dark accent-primary checked:bg-primary checked:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background-dark cursor-pointer transition-all hover:border-primary/50"
            style={{ accentColor: '#00FF85' }}
          />
          <span className="text-sm text-text-primary">Set signing order</span>
        </label>
      </div>

      {/* Recipients List */}
      <div className="space-y-4">
        {recipients.map((recipient, index) => {
          const isExpanded = expandedRecipients.has(recipient.id);
          const isActive = activeRecipientId === recipient.id;
          const isPlacing = isActive && placingFieldType !== null;

          return (
            <Card
              key={recipient.id}
              className={`p-0 overflow-hidden border-2 ${
                isActive
                  ? 'border-primary'
                  : 'border-border-dark'
              }`}
            >
              {/* Color Bar Header */}
              <div
                className="h-1"
                style={{ backgroundColor: recipient.color }}
              />

              <div className="p-4">
                {/* Recipient Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-text-secondary text-sm font-medium">
                        Recipient {index + 1}
                      </span>
                      {isPlacing && (
                        <span className="px-2 py-1 rounded bg-primary/20 text-primary text-xs font-medium">
                          Placing {getFieldTypeLabel(placingFieldType!)}...
                        </span>
                      )}
                    </div>

                    {/* Name Input */}
                    <div className="mb-3">
                      <label className="block text-text-secondary text-xs font-medium mb-1">
                        Name *
                      </label>
                      <input
                        type="text"
                        value={recipient.name}
                        onChange={(e) => onChange(recipient.id, { name: e.target.value })}
                        placeholder="Enter recipient name"
                        className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors"
                      />
                    </div>

                    {/* Role Selection (Template Mode) or Manual Assignment */}
                    {templateRoles && templateRoles.length > 0 ? (
                      <div className="mb-3 relative" ref={(el) => { dropdownRefs.current[recipient.id] = el; }}>
                        <label className="block text-text-secondary text-xs font-medium mb-1">
                          Role
                        </label>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => {
                              const newOpen = new Set(openRoleDropdowns);
                              if (newOpen.has(recipient.id)) {
                                newOpen.delete(recipient.id);
                              } else {
                                newOpen.add(recipient.id);
                              }
                              setOpenRoleDropdowns(newOpen);
                            }}
                            className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors hover:bg-white/5 hover:border-primary/50 flex items-center justify-between"
                          >
                            <span className={recipient.role ? 'text-text-primary' : 'text-text-secondary'}>
                              {recipient.role || 'Select role...'}
                            </span>
                            <span className={`material-symbols-outlined text-text-secondary text-lg transition-transform ${
                              openRoleDropdowns.has(recipient.id) ? 'rotate-180' : ''
                            }`}>
                              arrow_drop_down
                            </span>
                          </button>
                          {openRoleDropdowns.has(recipient.id) && (
                            <div className="absolute top-full left-0 right-0 mt-1 z-50 bg-card-dark border border-border-dark rounded-lg shadow-xl overflow-hidden">
                              <button
                                type="button"
                                onClick={() => {
                                  onChange(recipient.id, { role: '' });
                                  const newOpen = new Set(openRoleDropdowns);
                                  newOpen.delete(recipient.id);
                                  setOpenRoleDropdowns(newOpen);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                                  !recipient.role
                                    ? 'bg-primary/20 text-primary'
                                    : 'text-text-primary hover:bg-white/5'
                                }`}
                              >
                                Select role...
                              </button>
                              {templateRoles.map((role) => (
                                <button
                                  key={role}
                                  type="button"
                                  onClick={() => {
                                    onChange(recipient.id, { role });
                                    const newOpen = new Set(openRoleDropdowns);
                                    newOpen.delete(recipient.id);
                                    setOpenRoleDropdowns(newOpen);
                                  }}
                                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                                    recipient.role === role
                                      ? 'bg-primary/20 text-primary'
                                      : 'text-text-primary hover:bg-white/5'
                                  }`}
                                >
                                  {role}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="mb-3">
                        <label className="block text-text-secondary text-xs font-medium mb-1">
                          Role (Optional)
                        </label>
                        <input
                          type="text"
                          value={recipient.role || ''}
                          onChange={(e) => onChange(recipient.id, { role: e.target.value })}
                          placeholder="e.g., Party A, Tenant"
                          className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors"
                        />
                      </div>
                    )}

                    {/* Delivery Method */}
                    <div className="mb-3">
                      <label className="block text-text-secondary text-xs font-medium mb-2">
                        Delivery *
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={recipient.deliveryMethod.includes('email')}
                            onChange={(e) => {
                              const newMethods: ('email' | 'sms' | 'whatsapp')[] = e.target.checked
                                ? [...recipient.deliveryMethod, 'email']
                                : recipient.deliveryMethod.filter((m) => m !== 'email') as ('email' | 'sms' | 'whatsapp')[];
                              onChange(recipient.id, { deliveryMethod: newMethods });
                            }}
                            className="h-4 w-4 rounded border border-border-dark bg-card-dark accent-primary"
                            style={{ accentColor: '#00FF85' }}
                          />
                          <span className="text-sm text-text-primary">Email</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={recipient.deliveryMethod.includes('sms')}
                            onChange={(e) => {
                              const newMethods: ('email' | 'sms' | 'whatsapp')[] = e.target.checked
                                ? [...recipient.deliveryMethod, 'sms']
                                : recipient.deliveryMethod.filter((m) => m !== 'sms') as ('email' | 'sms' | 'whatsapp')[];
                              onChange(recipient.id, { deliveryMethod: newMethods });
                            }}
                            className="h-4 w-4 rounded border border-border-dark bg-card-dark accent-primary"
                            style={{ accentColor: '#00FF85' }}
                          />
                          <span className="text-sm text-text-primary">SMS</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={recipient.deliveryMethod.includes('whatsapp')}
                            onChange={(e) => {
                              const newMethods: ('email' | 'sms' | 'whatsapp')[] = e.target.checked
                                ? [...recipient.deliveryMethod, 'whatsapp']
                                : recipient.deliveryMethod.filter((m) => m !== 'whatsapp') as ('email' | 'sms' | 'whatsapp')[];
                              onChange(recipient.id, { deliveryMethod: newMethods });
                            }}
                            className="h-4 w-4 rounded border border-border-dark bg-card-dark accent-primary"
                            style={{ accentColor: '#00FF85' }}
                          />
                          <span className="text-sm text-text-primary">WhatsApp</span>
                        </label>
                      </div>
                    </div>

                    {/* Email Input */}
                    {recipient.deliveryMethod.includes('email') && (
                      <div className="mb-3">
                        <label className="block text-text-secondary text-xs font-medium mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={recipient.email}
                          onChange={(e) => onChange(recipient.id, { email: e.target.value })}
                          placeholder="recipient@example.com"
                          className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors"
                        />
                      </div>
                    )}

                    {/* SMS Phone Input */}
                    {recipient.deliveryMethod.includes('sms') && (
                      <div className="mb-3">
                        <label className="block text-text-secondary text-xs font-medium mb-1">
                          SMS Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={recipient.smsPhone || ''}
                          onChange={(e) => onChange(recipient.id, { smsPhone: e.target.value })}
                          placeholder="+1 234 567 8900"
                          className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors"
                        />
                        <p className="text-text-secondary text-xs mt-1">
                          Include country code (e.g., +1 for US)
                        </p>
                      </div>
                    )}

                    {/* WhatsApp Phone Input */}
                    {recipient.deliveryMethod.includes('whatsapp') && (
                      <div className="mb-3">
                        <label className="block text-text-secondary text-xs font-medium mb-1">
                          WhatsApp Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={recipient.whatsappPhone || ''}
                          onChange={(e) => onChange(recipient.id, { whatsappPhone: e.target.value })}
                          placeholder="+1 234 567 8900"
                          className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors"
                        />
                        <p className="text-text-secondary text-xs mt-1">
                          Include country code (e.g., +1 for US)
                        </p>
                      </div>
                    )}

                    {/* Field Toolbar */}
                    <div className="mb-3">
                      <label className="block text-text-secondary text-xs font-medium mb-2">
                        Add Fields
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {FIELD_TYPES.map((field) => (
                          <button
                            key={field.type}
                            onClick={() => {
                              if (isPlacing && placingFieldType === field.type) {
                                onCancelPlacing();
                              } else {
                                onAddField(recipient.id, field.type);
                              }
                            }}
                            disabled={isPlacing && placingFieldType !== field.type}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                              isPlacing && placingFieldType === field.type
                                ? 'bg-primary text-background-dark'
                                : 'bg-container-dark text-text-primary hover:bg-white/5 border border-border-dark'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                            title={field.label}
                          >
                            <span className="material-symbols-outlined text-base">
                              {field.icon}
                            </span>
                            <span>{field.label}</span>
                          </button>
                        ))}
                      </div>
                      {isPlacing && (
                        <p className="text-xs text-primary mt-2">
                          Click on the document preview to place this field
                        </p>
                      )}
                    </div>

                    {/* Assigned Fields List */}
                    {recipient.fields.length > 0 && (
                      <div className="mb-3">
                        <label className="block text-text-secondary text-xs font-medium mb-2">
                          Assigned Fields ({recipient.fields.length})
                        </label>
                        <div className="space-y-2">
                          {recipient.fields.map((field) => {
                            const isEditable = field.type === 'text' || field.type === 'title' || field.type === 'company';
                            return (
                              <div
                                key={field.id}
                                className="flex items-center justify-between bg-container-dark px-3 py-2 rounded-lg border border-border-dark"
                              >
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span
                                    className="material-symbols-outlined text-sm flex-shrink-0"
                                    style={{ color: recipient.color }}
                                  >
                                    {getFieldTypeIcon(field.type)}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <span className="text-sm text-text-primary">
                                      {getFieldTypeLabel(field.type)} - Page {field.page}
                                    </span>
                                    {isEditable && field.value && (
                                      <p className="text-xs text-text-secondary mt-0.5 truncate">
                                        Value: {field.value}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={() => onRemoveField(recipient.id, field.id)}
                                  className="text-text-secondary hover:text-red-500 transition-colors flex-shrink-0 ml-2"
                                  title="Remove field"
                                >
                                  <span className="material-symbols-outlined text-base">
                                    close
                                  </span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end mt-4">
                      {recipients.length > 1 && (
                        <button
                          onClick={() => onRemove(recipient.id)}
                          className="text-text-secondary hover:text-red-500 transition-colors"
                          title="Remove recipient"
                        >
                          <span className="material-symbols-outlined text-xl">delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add Recipient Button */}
      <button
        onClick={onAdd}
        className="w-full flex items-center justify-center gap-2 h-10 rounded-lg border-2 border-dashed border-border-dark text-text-secondary hover:border-primary hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined">person_add</span>
        <span>Add Another Recipient</span>
      </button>

      {/* Add Delay Button */}
      <button className="w-full flex items-center justify-center gap-2 h-10 rounded-lg bg-container-dark border border-border-dark text-text-primary hover:bg-white/5 transition-colors">
        <span className="material-symbols-outlined">schedule</span>
        <span>+ Add Delay</span>
      </button>

      {/* Message Section */}
      <Card className="p-4">
        <label className="flex items-center space-x-3 cursor-pointer mb-4">
          <input
            type="checkbox"
            checked={showMessageSection}
            onChange={(e) => setShowMessageSection(e.target.checked)}
            className="h-5 w-5 rounded border border-border-dark bg-card-dark accent-primary"
            style={{ accentColor: '#00FF85' }}
          />
          <span className="text-sm text-text-primary">
            Custom message and language for each recipient
          </span>
        </label>

        {showMessageSection && (
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-text-secondary text-xs font-medium mb-1">
                Subject * <span className="text-text-secondary">({subject.length}/100)</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => {
                  if (e.target.value.length <= 100) {
                    onSubjectChange(e.target.value);
                  }
                }}
                placeholder="Enter email subject"
                className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors"
              />
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium mb-1">
                Message <span className="text-text-secondary">({message.length}/10000)</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => {
                  if (e.target.value.length <= 10000) {
                    onMessageChange(e.target.value);
                  }
                }}
                placeholder="Enter message"
                rows={4}
                className="w-full bg-container-dark border border-border-dark rounded-lg text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/50 px-4 py-2.5 transition-colors resize-none"
              />
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
