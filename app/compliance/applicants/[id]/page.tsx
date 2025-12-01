'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';

interface ApplicantDetail {
  id: string;
  applicationId: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  jurisdiction: string;
  status: 'pending' | 'in_review' | 'approved' | 'rejected';
  riskLevel: 'low' | 'medium' | 'high';
  submittedAt: string;
  assignedTo?: string;
  aiConfidence?: number;
  aiRecommendation?: {
    action: 'approve' | 'review' | 'reject';
    confidence: number;
    reasoning: string[];
  };
  documents: Array<{
    id: string;
    name: string;
    type: string;
    uploadedAt: string;
    status: 'verified' | 'pending' | 'flagged';
  }>;
  kycData: {
    dateOfBirth: string;
    nationality: string;
    address: string;
    idNumber: string;
    idType: string;
  };
}

const mockApplicantDetail: ApplicantDetail = {
  id: '1',
  applicationId: 'APP-82345',
  name: 'John Smith',
  email: 'john.smith@example.com',
  phone: '+852 1234 5678',
  company: 'Tech Corp Ltd',
  jurisdiction: 'Hong Kong',
  status: 'pending',
  riskLevel: 'low',
  submittedAt: '2024-11-30T10:30:00Z',
  aiConfidence: 0.92,
  aiRecommendation: {
    action: 'approve',
    confidence: 0.92,
    reasoning: [
      'All required documents are verified and match the provided information',
      'No adverse media or sanctions matches found',
      'Company registration is valid and active',
      'Financial records show consistent business operations',
    ],
  },
  documents: [
    {
      id: 'doc1',
      name: 'Passport.pdf',
      type: 'Identity Document',
      uploadedAt: '2024-11-30T10:25:00Z',
      status: 'verified',
    },
    {
      id: 'doc2',
      name: 'Company_Registration.pdf',
      type: 'Business Document',
      uploadedAt: '2024-11-30T10:26:00Z',
      status: 'verified',
    },
    {
      id: 'doc3',
      name: 'Bank_Statement.pdf',
      type: 'Financial Document',
      uploadedAt: '2024-11-30T10:27:00Z',
      status: 'pending',
    },
  ],
  kycData: {
    dateOfBirth: '1985-05-15',
    nationality: 'Hong Kong',
    address: '123 Main Street, Central, Hong Kong',
    idNumber: 'A123456(7)',
    idType: 'Hong Kong ID Card',
  },
};

const statusMap: Record<ApplicantDetail['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  pending: { label: 'Pending', type: 'pending' },
  in_review: { label: 'In Review', type: 'info' },
  approved: { label: 'Approved', type: 'success' },
  rejected: { label: 'Rejected', type: 'error' },
};

const riskLevelMap: Record<ApplicantDetail['riskLevel'], { label: string; type: 'success' | 'warning' | 'error' }> = {
  low: { label: 'Low', type: 'success' },
  medium: { label: 'Medium', type: 'warning' },
  high: { label: 'High', type: 'error' },
};

const actionMap: Record<'approve' | 'review' | 'reject', { label: string; color: string }> = {
  approve: { label: 'Approve', color: 'text-primary' },
  review: { label: 'Review', color: 'text-amber-500' },
  reject: { label: 'Reject', color: 'text-red-500' },
};

export default function ApplicantDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [applicant] = useState<ApplicantDetail>(mockApplicantDetail);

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

  const handleApprove = () => {
    // TODO: Implement approve logic
    console.log('Approve application');
  };

  const handleReject = () => {
    // TODO: Implement reject logic
    console.log('Reject application');
  };

  const handleAssign = () => {
    // TODO: Implement assign logic
    console.log('Assign application');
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
            <h2 className="text-text-primary text-xl font-bold leading-tight">
              {applicant.applicationId}
            </h2>
            <p className="text-text-secondary text-sm">{applicant.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={statusMap[applicant.status].type} label={statusMap[applicant.status].label} />
          <StatusBadge status={riskLevelMap[applicant.riskLevel].type} label={riskLevelMap[applicant.riskLevel].label} />
          <Link
            href={`/compliance/applicants/review?id=${applicant.id}`}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            <span className="material-symbols-outlined text-lg">rate_review</span>
            <span>Review</span>
          </Link>
        </div>
      </header>

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* AI Recommendation */}
            {applicant.aiRecommendation && (
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-2xl">auto_awesome</span>
                    <div>
                      <h3 className="text-text-primary text-lg font-bold">AI Recommendation</h3>
                      <p className="text-text-secondary text-sm">
                        Confidence: {Math.round(applicant.aiRecommendation.confidence * 100)}%
                      </p>
                    </div>
                  </div>
                  <span className={`text-lg font-bold ${actionMap[applicant.aiRecommendation.action].color}`}>
                    {actionMap[applicant.aiRecommendation.action].label}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-text-secondary text-sm font-medium mb-2">Reasoning:</p>
                  <ul className="space-y-2">
                    {applicant.aiRecommendation.reasoning.map((reason, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-sm mt-0.5">check_circle</span>
                        <span className="text-text-primary text-sm">{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}

            {/* Applicant Information */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Applicant Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Full Name</p>
                  <p className="text-text-primary">{applicant.name}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Email</p>
                  <p className="text-text-primary">{applicant.email}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Phone</p>
                  <p className="text-text-primary">{applicant.phone}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Company</p>
                  <p className="text-text-primary">{applicant.company}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Jurisdiction</p>
                  <p className="text-text-primary">{applicant.jurisdiction}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Submitted At</p>
                  <p className="text-text-primary">{formatDate(applicant.submittedAt)}</p>
                </div>
              </div>
            </Card>

            {/* KYC Data */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">KYC Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Date of Birth</p>
                  <p className="text-text-primary">{applicant.kycData.dateOfBirth}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Nationality</p>
                  <p className="text-text-primary">{applicant.kycData.nationality}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">ID Type</p>
                  <p className="text-text-primary">{applicant.kycData.idType}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">ID Number</p>
                  <p className="text-text-primary font-mono">{applicant.kycData.idNumber}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-text-secondary text-sm font-medium mb-1">Address</p>
                  <p className="text-text-primary">{applicant.kycData.address}</p>
                </div>
              </div>
            </Card>

            {/* Documents */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Documents</h3>
              <div className="space-y-3">
                {applicant.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-card-dark border border-border-dark hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-text-secondary">description</span>
                      <div>
                        <p className="text-text-primary font-medium">{doc.name}</p>
                        <p className="text-text-secondary text-xs">{doc.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge
                        status={
                          doc.status === 'verified'
                            ? 'success'
                            : doc.status === 'pending'
                            ? 'pending'
                            : 'error'
                        }
                        label={doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                      />
                      <button className="flex items-center justify-center size-8 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors">
                        <span className="material-symbols-outlined text-lg">visibility</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={handleApprove}
                  disabled={applicant.status === 'approved'}
                >
                  <span className="material-symbols-outlined mr-2">check_circle</span>
                  Approve Application
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={handleReject}
                  disabled={applicant.status === 'rejected'}
                >
                  <span className="material-symbols-outlined mr-2">cancel</span>
                  Reject Application
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={handleAssign}
                >
                  <span className="material-symbols-outlined mr-2">person_add</span>
                  Assign Reviewer
                </Button>
              </div>
            </Card>

            {/* Status Info */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Status Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Current Status</p>
                  <StatusBadge
                    status={statusMap[applicant.status].type}
                    label={statusMap[applicant.status].label}
                  />
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Risk Level</p>
                  <StatusBadge
                    status={riskLevelMap[applicant.riskLevel].type}
                    label={riskLevelMap[applicant.riskLevel].label}
                  />
                </div>
                {applicant.assignedTo && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Assigned To</p>
                    <p className="text-text-primary">{applicant.assignedTo}</p>
                  </div>
                )}
                {applicant.aiConfidence && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">AI Confidence</p>
                    <p className="text-primary font-medium">
                      {Math.round(applicant.aiConfidence * 100)}%
                    </p>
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
