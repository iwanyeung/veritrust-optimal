'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TemplateSelector } from '@/components/compliance/TemplateSelector';
import { FileUpload } from '@/components/compliance/FileUpload';
import { RecipientForm } from '@/components/compliance/RecipientForm';
import { DocumentPreview } from '@/components/compliance/DocumentPreview';
import { Card } from '@/components/shared/Card';

type Step = 'template' | 'recipients' | 'review';

export type FieldType = 'signature' | 'date' | 'stamp' | 'text' | 'title' | 'company' | 'email';

export interface Field {
  id: string;
  type: FieldType;
  page: number;
  x: number;
  y: number;
  required: boolean;
  label?: string;
  value?: string; // Editable content for text, title, company fields
}

export interface Recipient {
  id: string;
  name: string;
  email: string;
  role?: string; // e.g., "Party A", "Tenant", "Director"
  deliveryMethod: ('email' | 'sms' | 'whatsapp')[];
  fields: Field[];
  color: string; // Color for visual identification
  accessCode?: string;
  privateMessage?: string;
  smsPhone?: string;
  whatsappPhone?: string;
}

export interface DocumentData {
  file?: File;
  templateId?: string;
  name: string;
  type: 'upload' | 'template';
  roles?: string[]; // Predefined roles from template
}

// Color palette for recipients
const RECIPIENT_COLORS = ['#00FF85', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444', '#06b6d4'];

export default function NewSignaturePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>('template');
  const [document, setDocument] = useState<DocumentData | null>(null);
  const [recipients, setRecipients] = useState<Recipient[]>([
    { 
      id: '1', 
      name: '', 
      email: '',
      deliveryMethod: ['email'],
      fields: [],
      color: RECIPIENT_COLORS[0],
      smsPhone: '',
      whatsappPhone: '',
    },
  ]);
  const [signingOrder, setSigningOrder] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [activeRecipientId, setActiveRecipientId] = useState<string | null>(null);
  const [placingFieldType, setPlacingFieldType] = useState<FieldType | null>(null);

  const handleTemplateSelect = (templateId: string, templateName: string) => {
    // Mock predefined roles for templates
    const templateRoles = ['Party A', 'Party B', 'Witness', 'Director'];
    setDocument({
      templateId,
      name: templateName,
      type: 'template',
      roles: templateRoles,
    });
    setCurrentStep('recipients');
  };

  const handleFileUpload = (file: File) => {
    setDocument({
      file,
      name: file.name,
      type: 'upload',
    });
    setCurrentStep('recipients');
  };

  const handleAddRecipient = () => {
    const newId = Date.now().toString();
    const colorIndex = recipients.length % RECIPIENT_COLORS.length;
    setRecipients([
      ...recipients,
      { 
        id: newId, 
        name: '', 
        email: '',
        deliveryMethod: ['email'],
        fields: [],
        color: RECIPIENT_COLORS[colorIndex],
        smsPhone: '',
        whatsappPhone: '',
      },
    ]);
  };

  const handleRemoveRecipient = (id: string) => {
    if (recipients.length > 1) {
      setRecipients(recipients.filter((r) => r.id !== id));
      if (activeRecipientId === id) {
        setActiveRecipientId(null);
        setPlacingFieldType(null);
      }
    }
  };

  const handleRecipientChange = (
    id: string, 
    updates: Partial<Recipient>
  ) => {
    setRecipients(
      recipients.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  };

  const handleAddField = (recipientId: string, fieldType: FieldType) => {
    setActiveRecipientId(recipientId);
    setPlacingFieldType(fieldType);
  };

  const handlePlaceField = (page: number, x: number, y: number) => {
    if (!activeRecipientId || !placingFieldType) return;

    const newField: Field = {
      id: Date.now().toString(),
      type: placingFieldType,
      page,
      x,
      y,
      required: true,
      value: placingFieldType === 'text' || placingFieldType === 'title' || placingFieldType === 'company' ? '' : undefined,
    };

    setRecipients(
      recipients.map((r) =>
        r.id === activeRecipientId
          ? { ...r, fields: [...r.fields, newField] }
          : r
      )
    );

    // Reset placing mode
    setActiveRecipientId(null);
    setPlacingFieldType(null);
  };

  const handleUpdateFieldValue = (recipientId: string, fieldId: string, value: string) => {
    console.log('Updating field value:', { recipientId, fieldId, value });
    setRecipients((prevRecipients) => {
      const updated = prevRecipients.map((r) =>
        r.id === recipientId
          ? {
              ...r,
              fields: r.fields.map((f) => {
                if (f.id === fieldId) {
                  console.log('Found field to update:', f, 'New value:', value);
                  return { ...f, value };
                }
                return f;
              }),
            }
          : r
      );
      console.log('Updated recipients:', updated);
      return updated;
    });
  };

  const handleUpdateFieldPosition = (recipientId: string, fieldId: string, x: number, y: number) => {
    setRecipients((prevRecipients) =>
      prevRecipients.map((r) =>
        r.id === recipientId
          ? {
              ...r,
              fields: r.fields.map((f) =>
                f.id === fieldId ? { ...f, x, y } : f
              ),
            }
          : r
      )
    );
  };

  const handleRemoveField = (recipientId: string, fieldId: string) => {
    setRecipients(
      recipients.map((r) =>
        r.id === recipientId
          ? { ...r, fields: r.fields.filter((f) => f.id !== fieldId) }
          : r
      )
    );
  };

  const handleCancelPlacing = () => {
    setActiveRecipientId(null);
    setPlacingFieldType(null);
  };

  const handleNext = () => {
    if (currentStep === 'template' && document) {
      setCurrentStep('recipients');
    } else if (currentStep === 'recipients') {
      // Validate recipients
      const validRecipients = recipients.filter(
        (r) => r.name.trim() && (r.deliveryMethod.includes('email') ? r.email.trim() : true)
      );
      if (validRecipients.length === 0) {
        alert('Please add at least one recipient');
        return;
      }
      // Validate email format for email delivery
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalidEmails = validRecipients.filter(
        (r) => r.deliveryMethod.includes('email') && !emailRegex.test(r.email)
      );
      if (invalidEmails.length > 0) {
        alert('Please enter valid email addresses for recipients using email delivery');
        return;
      }
      // Validate SMS phone numbers
      const phoneRegex = /^\+?[1-9]\d{1,14}$/; // E.164 format
      const invalidSmsPhones = validRecipients.filter(
        (r) => r.deliveryMethod.includes('sms') && (!r.smsPhone || !phoneRegex.test(r.smsPhone.replace(/\s/g, '')))
      );
      if (invalidSmsPhones.length > 0) {
        alert('Please enter valid phone numbers for recipients using SMS delivery');
        return;
      }
      // Validate WhatsApp phone numbers
      const invalidWhatsAppPhones = validRecipients.filter(
        (r) => r.deliveryMethod.includes('whatsapp') && (!r.whatsappPhone || !phoneRegex.test(r.whatsappPhone.replace(/\s/g, '')))
      );
      if (invalidWhatsAppPhones.length > 0) {
        alert('Please enter valid phone numbers for recipients using WhatsApp delivery');
        return;
      }
      // Validate delivery methods
      const recipientsWithoutDelivery = validRecipients.filter(
        (r) => r.deliveryMethod.length === 0
      );
      if (recipientsWithoutDelivery.length > 0) {
        alert('Please select at least one delivery method for each recipient');
        return;
      }
      // Warn if no fields are assigned (but allow proceeding)
      const recipientsWithoutFields = validRecipients.filter((r) => r.fields.length === 0);
      if (recipientsWithoutFields.length > 0) {
        const proceed = confirm(
          `Some recipients don't have any fields assigned. Do you want to continue?`
        );
        if (!proceed) return;
      }
      setCurrentStep('review');
    }
  };

  const handleBack = () => {
    if (currentStep === 'recipients') {
      setCurrentStep('template');
    } else if (currentStep === 'review') {
      setCurrentStep('recipients');
    }
  };

  const handleSend = async () => {
    // Validate all fields
    if (!document) {
      alert('Please select a document or template');
      return;
    }

    const validRecipients = recipients.filter(
      (r) => {
        const hasName = r.name.trim();
        const hasEmail = r.deliveryMethod.includes('email') ? r.email.trim() : true;
        const hasSms = r.deliveryMethod.includes('sms') ? r.smsPhone?.trim() : true;
        const hasWhatsApp = r.deliveryMethod.includes('whatsapp') ? r.whatsappPhone?.trim() : true;
        return hasName && hasEmail && hasSms && hasWhatsApp;
      }
    );
    if (validRecipients.length === 0) {
      alert('Please add at least one recipient');
      return;
    }

    // TODO: Implement actual API call
    console.log('Sending signature request:', {
      document,
      recipients: validRecipients,
      signingOrder,
      subject,
      message,
    });

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Redirect to main page
    router.push('/compliance/e-signature');
  };

  const getStepNumber = (step: Step) => {
    const steps: Step[] = ['template', 'recipients', 'review'];
    return steps.indexOf(step) + 1;
  };

  const isStepActive = (step: Step) => {
    const steps: Step[] = ['template', 'recipients', 'review'];
    return steps.indexOf(currentStep) >= steps.indexOf(step);
  };

  const getFieldTypeLabel = (type: FieldType): string => {
    const labels: Record<FieldType, string> = {
      signature: 'Signature',
      date: 'Date',
      stamp: 'Stamp',
      text: 'Text',
      title: 'Title',
      company: 'Company',
      email: 'Email',
    };
    return labels[type] || type;
  };

  const getFieldTypeIcon = (type: FieldType): string => {
    const icons: Record<FieldType, string> = {
      signature: 'draw',
      date: 'calendar_today',
      stamp: 'verified',
      text: 'text_fields',
      title: 'badge',
      company: 'business',
      email: 'email',
    };
    return icons[type] || 'help';
  };

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center size-10 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-text-primary text-xl font-bold leading-tight">
            New Signature Request
          </h2>
        </div>
      </header>

      <div className="p-8 pt-12">
        {/* Step Indicator */}
        <div className="mb-[56px] px-4">
          <div className="flex items-center">
            <div className="flex items-center relative">
              <div
                className={`rounded-full transition duration-500 ease-in-out h-10 w-10 border-2 flex items-center justify-center ${
                  isStepActive('template')
                    ? 'border-primary bg-primary'
                    : 'border-border-dark'
                }`}
              >
                <span
                  className={`font-bold ${
                    isStepActive('template')
                      ? 'text-background-dark'
                      : 'text-text-secondary'
                  }`}
                >
                  1
                </span>
              </div>
              <div className="absolute top-0 -ml-10 text-center mt-16 w-32 text-xs font-medium uppercase text-primary">
                Template
              </div>
            </div>
            <div className="flex-auto border-t-2 transition duration-500 ease-in-out border-border-dark"></div>
            <div className="flex items-center relative">
              <div
                className={`rounded-full transition duration-500 ease-in-out h-10 w-10 border-2 flex items-center justify-center ${
                  isStepActive('recipients')
                    ? 'border-primary bg-primary'
                    : 'border-border-dark'
                }`}
              >
                <span
                  className={`font-bold ${
                    isStepActive('recipients')
                      ? 'text-background-dark'
                      : 'text-text-secondary'
                  }`}
                >
                  2
                </span>
              </div>
              <div className={`absolute top-0 -ml-10 text-center mt-16 w-32 text-xs font-medium uppercase ${
                isStepActive('recipients') ? 'text-primary' : 'text-text-secondary'
              }`}>
                Recipients
              </div>
            </div>
            <div className="flex-auto border-t-2 transition duration-500 ease-in-out border-border-dark"></div>
            <div className="flex items-center relative">
              <div
                className={`rounded-full transition duration-500 ease-in-out h-10 w-10 border-2 flex items-center justify-center ${
                  isStepActive('review')
                    ? 'border-primary bg-primary'
                    : 'border-border-dark'
                }`}
              >
                <span
                  className={`font-bold ${
                    isStepActive('review')
                      ? 'text-background-dark'
                      : 'text-text-secondary'
                  }`}
                >
                  3
                </span>
              </div>
              <div className={`absolute top-0 -ml-10 text-center mt-16 w-32 text-xs font-medium uppercase ${
                isStepActive('review') ? 'text-primary' : 'text-text-secondary'
              }`}>
                Review & Send
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {currentStep === 'template' && (
          <div className="space-y-6 mt-[44px]">
            <Card className="p-6">
              <h2 className="text-text-primary text-[22px] font-bold leading-tight tracking-[-0.015em] mb-4">
                Start from a Template
              </h2>
              <TemplateSelector
                onSelect={handleTemplateSelect}
                onUpload={handleFileUpload}
              />
            </Card>
          </div>
        )}

        {currentStep === 'recipients' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-16" style={{ maxWidth: '1400px', marginLeft: 'auto', marginRight: 'auto' }}>
            <div className="lg:col-span-1" style={{ minWidth: '0' }}>
              <RecipientForm
                recipients={recipients}
                onAdd={handleAddRecipient}
                onRemove={handleRemoveRecipient}
                onChange={handleRecipientChange}
                signingOrder={signingOrder}
                onSigningOrderChange={setSigningOrder}
                onAddField={handleAddField}
                onRemoveField={handleRemoveField}
                activeRecipientId={activeRecipientId}
                placingFieldType={placingFieldType}
                onCancelPlacing={handleCancelPlacing}
                templateRoles={document?.roles}
                subject={subject}
                message={message}
                onSubjectChange={setSubject}
                onMessageChange={setMessage}
              />
              <button
                onClick={handleNext}
                className="w-full flex items-center justify-center gap-2 h-10 mt-8 rounded-lg bg-primary text-background-dark font-bold text-sm hover:bg-primary/90 transition-colors"
              >
                Next: Review & Send
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
            <div className="lg:col-span-2" style={{ minWidth: '0' }}>
              <DocumentPreview 
                document={document}
                recipients={recipients}
                onPlaceField={handlePlaceField}
                activeRecipientId={activeRecipientId}
                placingFieldType={placingFieldType}
                onUpdateFieldValue={handleUpdateFieldValue}
                onUpdateFieldPosition={handleUpdateFieldPosition}
              />
            </div>
          </div>
        )}

        {currentStep === 'review' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <Card className="p-6">
                <h3 className="text-text-primary text-lg font-bold mb-4">
                  Review Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">
                      Document
                    </p>
                    <p className="text-text-primary">{document?.name}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">
                      Recipients ({recipients.filter((r) => r.name && r.email).length})
                    </p>
                    <div className="space-y-3">
                      {recipients
                        .filter((r) => r.name && r.email)
                        .map((r, idx) => (
                          <div key={r.id} className="bg-container-dark p-3 rounded-lg border border-border-dark">
                            <div className="flex items-center gap-2 mb-2">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: r.color }}
                              />
                              <p className="text-text-primary text-sm font-medium">
                                {r.name}
                              </p>
                            </div>
                            <p className="text-text-secondary text-xs mb-2">{r.email}</p>
                            {r.role && (
                              <p className="text-text-secondary text-xs mb-2">
                                Role: {r.role}
                              </p>
                            )}
                            {r.fields.length > 0 && (
                              <div className="mt-2 pt-2 border-t border-border-dark">
                                <p className="text-text-secondary text-xs mb-1">
                                  Fields ({r.fields.length}):
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {r.fields.map((field) => (
                                    <span
                                      key={field.id}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs"
                                      style={{
                                        backgroundColor: `${r.color}20`,
                                        color: r.color,
                                      }}
                                    >
                                      <span className="material-symbols-outlined text-xs">
                                        {getFieldTypeIcon(field.type)}
                                      </span>
                                      {getFieldTypeLabel(field.type)}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                  {signingOrder && (
                    <div>
                      <p className="text-text-secondary text-sm font-medium mb-1">
                        Signing Order
                      </p>
                      <p className="text-text-primary text-sm">Enabled</p>
                    </div>
                  )}
                  {subject && (
                    <div>
                      <p className="text-text-secondary text-sm font-medium mb-1">
                        Subject
                      </p>
                      <p className="text-text-primary text-sm">{subject}</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
            <div className="lg:col-span-2">
              <DocumentPreview 
                document={document}
                recipients={recipients}
                onUpdateFieldValue={handleUpdateFieldValue}
                onUpdateFieldPosition={handleUpdateFieldPosition}
              />
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {currentStep !== 'recipients' && (
          <div className="flex justify-between items-center mt-8">
            <button
              onClick={handleBack}
              disabled={currentStep === 'template'}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card-dark text-text-primary hover:bg-card-dark/80 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              Back
            </button>
            <div className="flex gap-2">
              {currentStep === 'review' ? (
                <button
                  onClick={handleSend}
                  className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-bold"
                >
                  <span className="material-symbols-outlined">send</span>
                  Send Signature Request
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={currentStep === 'template' && !document}
                  className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

