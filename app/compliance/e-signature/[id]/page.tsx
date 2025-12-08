'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';

interface SignatureDetail {
  id: string;
  documentName: string;
  signerName: string;
  signerEmail: string;
  signerPhone?: string;
  status: 'pending' | 'sent' | 'signed' | 'declined' | 'expired';
  sentAt: string;
  signedAt?: string;
  expiresAt: string;
  reminderCount: number;
  applicantId?: string;
  documentUrl?: string;
  signatureData?: {
    ipAddress: string;
    userAgent: string;
    timestamp: string;
  };
}

// Helper function to generate ISO date string N days ago
const getDateDaysAgo = (daysAgo: number, hours: number = 10, minutes: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

// Helper function to generate ISO date string N days in the future
const getDateDaysFuture = (daysFuture: number, hours: number = 10, minutes: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysFuture);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

const mockSignatureDetail: SignatureDetail = {
  id: 'sig1',
  documentName: 'Compliance Agreement - Tech Corp Ltd',
  signerName: 'John Smith',
  signerEmail: 'john.smith@example.com',
  signerPhone: '+852 1234 5678',
  status: 'signed',
  sentAt: getDateDaysAgo(5, 10, 0), // 5 days ago
  signedAt: getDateDaysAgo(5, 14, 30), // Same day, 4.5 hours later
  expiresAt: getDateDaysFuture(2, 10, 0), // 2 days in the future
  reminderCount: 0,
  applicantId: 'APP-82345',
  documentUrl: '/documents/compliance-agreement.pdf',
  signatureData: {
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    timestamp: getDateDaysAgo(5, 14, 30), // Same as signedAt
  },
};

const statusMap: Record<SignatureDetail['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  pending: { label: 'Pending', type: 'pending' },
  sent: { label: 'Sent', type: 'info' },
  signed: { label: 'Signed', type: 'success' },
  declined: { label: 'Declined', type: 'error' },
  expired: { label: 'Expired', type: 'warning' },
};

export default function SignatureDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [signature] = useState<SignatureDetail>(mockSignatureDetail);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSendReminder = () => {
    // TODO: Implement send reminder logic
    console.log('Send reminder');
  };

  const handleResend = () => {
    // TODO: Implement resend logic
    console.log('Resend signature request');
  };

  const isExpiringSoon = () => {
    const expiry = new Date(signature.expiresAt);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 3 && daysUntilExpiry > 0;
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
          <div>
            <h2 className="text-text-primary text-xl font-bold leading-tight">{signature.documentName}</h2>
            <p className="text-text-secondary text-sm">{signature.signerName} ({signature.signerEmail})</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge
            status={statusMap[signature.status].type}
            label={statusMap[signature.status].label}
          />
          {isExpiringSoon() && (
            <StatusBadge status="warning" label="Expiring Soon" />
          )}
        </div>
      </header>

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Document Preview */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Document</h3>
              <div className="border border-border-dark rounded-lg p-8 bg-card-dark min-h-[400px] flex items-center justify-center">
                <div className="text-center">
                  <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">
                    description
                  </span>
                  <p className="text-text-primary font-medium mb-2">{signature.documentName}</p>
                  <p className="text-text-secondary text-sm">Document preview would be displayed here</p>
                  {signature.status === 'signed' && (
                    <div className="mt-4">
                      <span className="material-symbols-outlined text-primary text-4xl">draw</span>
                      <p className="text-primary text-sm font-medium mt-2">Signed</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Signer Information */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Signer Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Name</p>
                  <p className="text-text-primary">{signature.signerName}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Email</p>
                  <p className="text-text-primary">{signature.signerEmail}</p>
                </div>
                {signature.signerPhone && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Phone</p>
                    <p className="text-text-primary">{signature.signerPhone}</p>
                  </div>
                )}
                {signature.applicantId && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Applicant ID</p>
                    <p className="text-text-primary">{signature.applicantId}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Signature Details */}
            {signature.signatureData && (
              <Card className="p-6">
                <h3 className="text-text-primary text-lg font-bold mb-4">Signature Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Signed At</p>
                    <p className="text-text-primary">{formatDate(signature.signatureData.timestamp)}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">IP Address</p>
                    <p className="text-text-primary font-mono">{signature.signatureData.ipAddress}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-text-secondary text-sm font-medium mb-1">User Agent</p>
                    <p className="text-text-primary text-sm">{signature.signatureData.userAgent}</p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            {/* Status Info */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Status Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Current Status</p>
                  <StatusBadge
                    status={statusMap[signature.status].type}
                    label={statusMap[signature.status].label}
                  />
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Sent At</p>
                  <p className="text-text-primary text-sm">{formatDate(signature.sentAt)}</p>
                </div>
                {signature.signedAt && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Signed At</p>
                    <p className="text-text-primary text-sm">{formatDate(signature.signedAt)}</p>
                  </div>
                )}
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Expires At</p>
                  <p className={`text-sm ${isExpiringSoon() ? 'text-amber-500 font-medium' : 'text-text-primary'}`}>
                    {formatDate(signature.expiresAt)}
                  </p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Reminders Sent</p>
                  <p className="text-text-primary">{signature.reminderCount}</p>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Actions</h3>
              <div className="space-y-3">
                {signature.status !== 'signed' && signature.status !== 'expired' && (
                  <>
                    <Button
                      variant="secondary"
                      size="md"
                      className="w-full"
                      onClick={handleSendReminder}
                    >
                      <span className="material-symbols-outlined mr-2">send</span>
                      Send Reminder
                    </Button>
                    {signature.status === 'declined' && (
                      <Button
                        variant="primary"
                        size="md"
                        className="w-full"
                        onClick={handleResend}
                      >
                        <span className="material-symbols-outlined mr-2">refresh</span>
                        Resend Request
                      </Button>
                    )}
                  </>
                )}
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                >
                  <span className="material-symbols-outlined mr-2">download</span>
                  Download Document
                </Button>
                {signature.status === 'signed' && (
                  <Button
                    variant="secondary"
                    size="md"
                    className="w-full"
                  >
                    <span className="material-symbols-outlined mr-2">receipt_long</span>
                    View Certificate
                  </Button>
                )}
              </div>
            </Card>

            {/* Timeline */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div className="size-2 rounded-full bg-primary"></div>
                    <div className="w-0.5 h-full bg-border-dark mt-1"></div>
                  </div>
                  <div className="flex-1">
                    <p className="text-text-primary text-sm font-medium">Request Sent</p>
                    <p className="text-text-secondary text-xs">{formatDate(signature.sentAt)}</p>
                  </div>
                </div>
                {signature.reminderCount > 0 && (
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className="size-2 rounded-full bg-amber-500"></div>
                      <div className="w-0.5 h-full bg-border-dark mt-1"></div>
                    </div>
                    <div className="flex-1">
                      <p className="text-text-primary text-sm font-medium">
                        Reminder Sent ({signature.reminderCount}x)
                      </p>
                    </div>
                  </div>
                )}
                {signature.signedAt && (
                  <div className="flex items-start gap-3">
                    <div className="size-2 rounded-full bg-primary"></div>
                    <div className="flex-1">
                      <p className="text-text-primary text-sm font-medium">Document Signed</p>
                      <p className="text-text-secondary text-xs">{formatDate(signature.signedAt)}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
