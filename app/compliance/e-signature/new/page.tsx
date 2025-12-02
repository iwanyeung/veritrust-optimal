'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TemplateSelector } from '@/components/compliance/TemplateSelector';
import { FileUpload } from '@/components/compliance/FileUpload';
import { RecipientForm } from '@/components/compliance/RecipientForm';
import { DocumentPreview } from '@/components/compliance/DocumentPreview';
import { Card } from '@/components/shared/Card';

type Step = 'template' | 'recipients' | 'review';

interface Recipient {
  id: string;
  name: string;
  email: string;
}

interface DocumentData {
  file?: File;
  templateId?: string;
  name: string;
  type: 'upload' | 'template';
}

export default function NewSignaturePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>('template');
  const [document, setDocument] = useState<DocumentData | null>(null);
  const [recipients, setRecipients] = useState<Recipient[]>([
    { id: '1', name: '', email: '' },
  ]);
  const [signingOrder, setSigningOrder] = useState(false);

  const handleTemplateSelect = (templateId: string, templateName: string) => {
    setDocument({
      templateId,
      name: templateName,
      type: 'template',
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
    setRecipients([
      ...recipients,
      { id: Date.now().toString(), name: '', email: '' },
    ]);
  };

  const handleRemoveRecipient = (id: string) => {
    if (recipients.length > 1) {
      setRecipients(recipients.filter((r) => r.id !== id));
    }
  };

  const handleRecipientChange = (id: string, field: 'name' | 'email', value: string) => {
    setRecipients(
      recipients.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleNext = () => {
    if (currentStep === 'template' && document) {
      setCurrentStep('recipients');
    } else if (currentStep === 'recipients') {
      // Validate recipients
      const validRecipients = recipients.filter(
        (r) => r.name.trim() && r.email.trim()
      );
      if (validRecipients.length === 0) {
        alert('Please add at least one recipient');
        return;
      }
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalidEmails = validRecipients.filter((r) => !emailRegex.test(r.email));
      if (invalidEmails.length > 0) {
        alert('Please enter valid email addresses');
        return;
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
      (r) => r.name.trim() && r.email.trim()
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-16">
            <div className="lg:col-span-1">
              <RecipientForm
                recipients={recipients}
                onAdd={handleAddRecipient}
                onRemove={handleRemoveRecipient}
                onChange={handleRecipientChange}
                signingOrder={signingOrder}
                onSigningOrderChange={setSigningOrder}
              />
              <button
                onClick={handleNext}
                className="w-full flex items-center justify-center gap-2 h-10 mt-8 rounded-lg bg-primary text-background-dark font-bold text-sm hover:bg-primary/90 transition-colors"
              >
                Next: Review & Send
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
            <div className="lg:col-span-2">
              <DocumentPreview document={document} />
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
                    <div className="space-y-2">
                      {recipients
                        .filter((r) => r.name && r.email)
                        .map((r) => (
                          <div key={r.id} className="text-text-primary text-sm">
                            {r.name} ({r.email})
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
                </div>
              </Card>
            </div>
            <div className="lg:col-span-2">
              <DocumentPreview document={document} />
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

