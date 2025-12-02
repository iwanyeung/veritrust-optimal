'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { StatusBadge } from '@/components/compliance/StatusBadge';

interface ESignature {
  id: string;
  documentName: string;
  signerName: string;
  signerEmail: string;
  status: 'pending' | 'sent' | 'signed' | 'declined' | 'expired';
  sentAt: string;
  signedAt?: string;
  expiresAt: string;
  reminderCount: number;
  applicantId?: string;
}

interface ESignatureDetailPanelProps {
  signature: ESignature | null;
  onClose?: () => void;
}

const statusMap: Record<ESignature['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  pending: { label: 'Pending', type: 'pending' },
  sent: { label: 'Pending Signatures', type: 'info' },
  signed: { label: 'Completed', type: 'success' },
  declined: { label: 'Rejected', type: 'error' },
  expired: { label: 'Expired', type: 'warning' },
};

export function ESignatureDetailPanel({ signature, onClose }: ESignatureDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<'activity' | 'comments' | 'details'>('activity');
  const [complianceEnabled, setComplianceEnabled] = useState(true);
  const [comment, setComment] = useState('');

  if (!signature) {
    return (
      <div className="col-span-12 lg:col-span-5 flex flex-col bg-container-dark rounded-xl border border-white/10">
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">description</span>
            <p className="text-text-secondary text-sm">Select a document to view details</p>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const status = statusMap[signature.status];

  // Mock activity data
  const activities = [
    {
      type: 'add_task',
      text: `Compliance review requested by ${signature.signerName}.`,
      timestamp: signature.sentAt,
      icon: 'add_task',
      color: 'text-primary',
    },
    {
      type: 'visibility',
      text: `Document viewed by ${signature.signerName}.`,
      timestamp: new Date(new Date(signature.sentAt).getTime() - 3 * 60000).toISOString(),
      icon: 'visibility',
      color: 'text-text-secondary',
    },
    {
      type: 'send',
      text: 'Document sent to recipients.',
      timestamp: signature.sentAt,
      icon: 'send',
      color: 'text-text-secondary',
    },
    {
      type: 'person_add',
      text: `Request created by ${signature.signerName}.`,
      timestamp: new Date(new Date(signature.sentAt).getTime() - 1 * 60000).toISOString(),
      icon: 'person_add',
      color: 'text-text-secondary',
    },
  ];

  return (
    <div className="col-span-12 lg:col-span-5 flex flex-col bg-container-dark rounded-xl border border-white/10">
      {/* Header */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-text-primary">{signature.documentName}</h3>
            <p className="text-sm text-text-secondary">ID: #{signature.id.toUpperCase()}</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>

        {/* Compliance Review Toggle */}
        <div className="mt-4 p-3 rounded-lg bg-background-dark flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">verified_user</span>
            <div>
              <h4 className="font-semibold text-sm text-text-primary">Compliance Review</h4>
              <p className="text-xs text-text-secondary">Review and approve signature setup</p>
            </div>
          </div>
          <div className="relative inline-flex cursor-pointer items-center">
            <input
              checked={complianceEnabled}
              onChange={(e) => setComplianceEnabled(e.target.checked)}
              className="peer sr-only"
              id="compliance-toggle"
              type="checkbox"
            />
            <div className="h-6 w-11 rounded-full bg-white/20 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full peer-focus:ring-2 peer-focus:ring-primary/50"></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <button className="flex-1 flex items-center justify-center gap-2 overflow-hidden rounded-lg h-9 px-4 bg-primary text-background-dark text-sm font-bold leading-normal tracking-[0.015em] hover:opacity-90 transition-opacity">
            <span className="material-symbols-outlined">thumb_up</span>
            Approve Setup
          </button>
            <button className="flex-1 flex items-center justify-center gap-2 overflow-hidden rounded-lg h-9 px-4 bg-white/10 text-text-primary text-sm font-bold leading-normal tracking-[0.015em] hover:bg-white/20 transition-colors">
            <span className="material-symbols-outlined">edit</span>
            Request Changes
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 border-b border-white/10">
        <nav className="flex gap-6 -mb-px">
          <button
            onClick={() => setActiveTab('activity')}
            className={activeTab === 'activity' ? 'py-3 text-sm font-medium text-primary border-b-2 border-primary' : 'py-3 text-sm font-medium text-text-secondary border-b-2 border-transparent hover:text-text-primary hover:border-text-secondary transition-colors'}
          >
            Activity
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={activeTab === 'comments' ? 'py-3 text-sm font-medium text-primary border-b-2 border-primary' : 'py-3 text-sm font-medium text-text-secondary border-b-2 border-transparent hover:text-text-primary hover:border-text-secondary transition-colors'}
          >
            Comments
          </button>
          <button
            onClick={() => setActiveTab('details')}
            className={activeTab === 'details' ? 'py-3 text-sm font-medium text-primary border-b-2 border-primary' : 'py-3 text-sm font-medium text-text-secondary border-b-2 border-transparent hover:text-text-primary hover:border-text-secondary transition-colors'}
          >
            Details
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {activeTab === 'activity' && (
          <>
            {activities.map((activity, index) => (
              <div key={index} className="relative flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background-dark">
                  <span className={`material-symbols-outlined ${activity.color}`}>{activity.icon}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-text-primary">{activity.text}</p>
                  <p className="text-xs text-text-secondary">{formatDate(activity.timestamp)}</p>
                </div>
              </div>
            ))}
          </>
        )}

        {activeTab === 'comments' && (
          <div className="space-y-4">
            <p className="text-text-secondary text-sm">No comments yet.</p>
          </div>
        )}

        {activeTab === 'details' && (
          <div className="space-y-4">
            <div>
              <p className="text-text-secondary text-sm font-medium mb-1">Status</p>
              <StatusBadge status={status.type} label={status.label} />
            </div>
            <div>
              <p className="text-text-secondary text-sm font-medium mb-1">Signer</p>
              <p className="text-text-primary">{signature.signerName}</p>
              <p className="text-text-secondary text-sm">{signature.signerEmail}</p>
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
              <p className="text-text-primary text-sm">{formatDate(signature.expiresAt)}</p>
            </div>
            {signature.applicantId && (
              <div>
                <p className="text-text-secondary text-sm font-medium mb-1">Applicant ID</p>
                <p className="text-text-primary text-sm">{signature.applicantId}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Comment Input */}
      {activeTab === 'comments' && (
        <div className="p-4 bg-background-dark mt-auto">
          <div className="flex items-center gap-3">
            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-8 shrink-0 bg-container-dark"></div>
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="flex-1 bg-container-dark border border-white/10 rounded-lg h-10 px-4 text-sm text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Add a comment... (@mention to notify)"
            />
            <button className="flex items-center justify-center size-10 rounded-lg bg-primary text-background-dark hover:opacity-90 transition-opacity">
              <span className="material-symbols-outlined">send</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

