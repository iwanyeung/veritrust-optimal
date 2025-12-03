'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';
import { mockApplicantDetails } from '@/lib/mockApplicantDetails';
import { CorporateApplicantDetails, RiskLevel, Status, KYCStatus } from '@/lib/types';
import { exportApplicantReport } from '@/lib/exportReport';

const statusMap: Record<Status, { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  'KYC Pending': { label: 'KYC Pending', type: 'pending' },
  'In Review': { label: 'In Review', type: 'info' },
  'Approved': { label: 'Approved', type: 'success' },
  'Rejected': { label: 'Rejected', type: 'error' },
  'Data Collection': { label: 'Data Collection', type: 'warning' },
};

const riskLevelMap: Record<RiskLevel, { label: string; type: 'success' | 'warning' | 'error' }> = {
  Low: { label: 'Low', type: 'success' },
  Medium: { label: 'Medium', type: 'warning' },
  High: { label: 'High', type: 'error' },
};

const kycStatusMap: Record<KYCStatus, { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  Completed: { label: 'Completed', type: 'success' },
  Pending: { label: 'Pending', type: 'pending' },
  'In Review': { label: 'In Review', type: 'info' },
  Rejected: { label: 'Rejected', type: 'error' },
};

const actionMap: Record<'approve' | 'review' | 'reject', { label: string; color: string }> = {
  approve: { label: 'Approve', color: 'text-primary' },
  review: { label: 'Review', color: 'text-amber-500' },
  reject: { label: 'Reject', color: 'text-red-500' },
};

const docStatusMap: Record<'verified' | 'pending' | 'flagged', { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  verified: { label: 'Verified', type: 'success' },
  pending: { label: 'Pending', type: 'pending' },
  flagged: { label: 'Flagged', type: 'error' },
};

// 简单的股权架构可视化组件
function OwnershipStructureChart({ structure }: { structure: any }) {
  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-card-dark rounded-lg border border-border-dark">
      <div className="flex flex-col items-center gap-2">
        <div className="px-6 py-3 rounded-lg bg-primary/20 border-2 border-primary">
          <p className="text-text-primary font-bold text-sm">{structure.name}</p>
          <p className="text-text-secondary text-xs">{structure.percentage}%</p>
        </div>
        {structure.children && structure.children.length > 0 && (
          <div className="flex items-center gap-4 mt-2">
            {structure.children.map((child: any, index: number) => (
              <div key={child.id} className="flex flex-col items-center gap-2">
                <div className="h-px w-8 bg-border-dark"></div>
                <div className="px-4 py-2 rounded-lg bg-card-dark border border-border-dark">
                  <p className="text-text-primary font-medium text-xs">{child.name}</p>
                  <p className="text-text-secondary text-xs">{child.percentage}%</p>
                  <p className="text-text-secondary text-[10px] mt-1">{child.type}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CorporateApplicantDetailPage() {
  const router = useRouter();
  const params = useParams();
  const applicantId = params?.id as string;
  
  const [applicant, setApplicant] = useState<CorporateApplicantDetails | undefined>(
    mockApplicantDetails[applicantId]
  );
  const [isEditingComments, setIsEditingComments] = useState(false);
  const [reviewComments, setReviewComments] = useState(
    applicant?.reviewComments?.comments || ''
  );

  if (!applicant) {
    return (
      <div className="p-8">
        <Card className="p-6">
          <p className="text-text-primary">Applicant not found</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors"
          >
            Go Back
          </button>
        </Card>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSaveComments = () => {
    if (!applicant) return;
    
    // 更新审核意见
    const decision: 'Approved' | 'Rejected' = applicant.status === 'Approved' ? 'Approved' : 'Rejected';
    const updatedApplicant: CorporateApplicantDetails = {
      ...applicant,
      reviewComments: {
        reviewer: applicant.assignedTo, // 使用当前分配人
        reviewDate: new Date().toISOString().split('T')[0],
        comments: reviewComments,
        decision: decision,
      },
    };
    
    setApplicant(updatedApplicant);
    setIsEditingComments(false);
    // TODO: 保存到后端
  };

  const handleExportReport = async () => {
    if (applicant) {
      try {
        await exportApplicantReport(applicant);
      } catch (error) {
        console.error('Failed to export report:', error);
        alert('导出报告失败，请稍后重试');
      }
    }
  };

  const isCompleted = applicant?.status === 'Approved' || applicant?.status === 'Rejected';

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
              {applicant.companyName}
            </h2>
            <p className="text-text-secondary text-sm">ID: {applicant.companyId}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge
            status={statusMap[applicant.status].type}
            label={statusMap[applicant.status].label}
          />
          <StatusBadge
            status={riskLevelMap[applicant.riskLevel].type}
            label={riskLevelMap[applicant.riskLevel].label}
          />
          {isCompleted && (
            <button
              onClick={handleExportReport}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              <span className="material-symbols-outlined text-lg">download</span>
              Export Report
            </button>
          )}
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
                    <span className="material-symbols-outlined text-primary text-2xl">
                      auto_awesome
                    </span>
                    <div>
                      <h3 className="text-text-primary text-lg font-bold">AI Recommendation</h3>
                      <p className="text-text-secondary text-sm">
                        Confidence: {Math.round(applicant.aiRecommendation.confidence * 100)}%
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-lg font-bold ${actionMap[applicant.aiRecommendation.action].color}`}
                  >
                    {actionMap[applicant.aiRecommendation.action].label}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-text-secondary text-sm font-medium mb-2">Reasoning:</p>
                  <ul className="space-y-2">
                    {applicant.aiRecommendation.reasoning.map((reason, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-sm mt-0.5">
                          check_circle
                        </span>
                        <span className="text-text-primary text-sm">{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}

            {/* AI Summary - 仅在已完成状态显示 */}
            {isCompleted && applicant.aiSummary && (
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-primary text-2xl">summarize</span>
                  <div>
                    <h3 className="text-text-primary text-lg font-bold">AI Executive Summary</h3>
                    <p className="text-text-secondary text-sm">
                      Generated: {formatDateTime(applicant.aiSummary.generatedAt)}
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-card-dark p-4 rounded-lg border border-border-dark">
                    <p className="text-text-primary text-sm leading-relaxed whitespace-pre-wrap">
                      {applicant.aiSummary.summary}
                    </p>
                  </div>
                  
                  {applicant.aiSummary.keyFindings && applicant.aiSummary.keyFindings.length > 0 && (
                    <div>
                      <p className="text-text-secondary text-sm font-medium mb-2">Key Findings:</p>
                      <ul className="space-y-2">
                        {applicant.aiSummary.keyFindings.map((finding, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-primary text-sm mt-0.5">
                              check_circle
                            </span>
                            <span className="text-text-primary text-sm">{finding}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {applicant.aiSummary.recommendation && (
                    <div className="bg-primary/10 border border-primary/30 p-4 rounded-lg">
                      <p className="text-text-secondary text-sm font-medium mb-1">Recommendation:</p>
                      <p className="text-primary font-bold">{applicant.aiSummary.recommendation}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* 审核意见卡片 - 仅在已完成状态显示 */}
            {isCompleted && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-text-primary text-lg font-bold">Review Comments</h3>
                  {!isEditingComments && (
                    <button
                      onClick={() => setIsEditingComments(true)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card-dark border border-border-dark text-text-primary hover:bg-card-dark/80 transition-colors text-sm"
                    >
                      <span className="material-symbols-outlined text-base">edit</span>
                      Edit Comments
                    </button>
                  )}
                </div>
                
                {isEditingComments ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-text-secondary text-sm font-medium mb-2">
                        Review Comments
                      </label>
                      <textarea
                        value={reviewComments}
                        onChange={(e) => setReviewComments(e.target.value)}
                        className="w-full h-32 px-4 py-3 rounded-lg bg-card-dark border border-border-dark text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                        placeholder="Enter review comments..."
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleSaveComments}
                        className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
                      >
                        Save Comments
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingComments(false);
                          setReviewComments(applicant?.reviewComments?.comments || '');
                        }}
                        className="px-4 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary hover:bg-card-dark/80 transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applicant.reviewComments ? (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-text-secondary text-sm font-medium mb-1">Reviewer</p>
                            <p className="text-text-primary">{applicant.reviewComments.reviewer}</p>
                          </div>
                          <div>
                            <p className="text-text-secondary text-sm font-medium mb-1">Review Date</p>
                            <p className="text-text-primary">{formatDate(applicant.reviewComments.reviewDate)}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-text-secondary text-sm font-medium mb-2">Comments</p>
                          <p className="text-text-primary whitespace-pre-wrap bg-card-dark p-4 rounded-lg border border-border-dark">
                            {applicant.reviewComments.comments}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 text-text-secondary">
                        <p>No review comments yet.</p>
                        <button
                          onClick={() => setIsEditingComments(true)}
                          className="mt-3 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
                        >
                          Add Review Comments
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )}

            {/* Registration Information */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Registration Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Registration Number</p>
                  <p className="text-text-primary">{applicant.registrationNumber}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Jurisdiction</p>
                  <p className="text-text-primary">{applicant.jurisdiction}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Incorporation Date</p>
                  <p className="text-text-primary">{formatDate(applicant.incorporationDate)}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Business Type</p>
                  <p className="text-text-primary">{applicant.businessType}</p>
                </div>
              </div>
            </Card>

            {/* Contact Information */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <p className="text-text-secondary text-sm font-medium mb-1">Registered Address</p>
                  <p className="text-text-primary">{applicant.registeredAddress}</p>
                </div>
                {applicant.businessAddress && (
                  <div className="md:col-span-2">
                    <p className="text-text-secondary text-sm font-medium mb-1">Business Address</p>
                    <p className="text-text-primary">{applicant.businessAddress}</p>
                  </div>
                )}
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Email</p>
                  <p className="text-text-primary">{applicant.email}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Phone</p>
                  <p className="text-text-primary">{applicant.phone}</p>
                </div>
                {applicant.website && (
                  <div className="md:col-span-2">
                    <p className="text-text-secondary text-sm font-medium mb-1">Website</p>
                    <a
                      href={applicant.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {applicant.website}
                    </a>
                  </div>
                )}
              </div>
            </Card>

            {/* Business Information */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Business Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Industry</p>
                  <p className="text-text-primary">{applicant.industry}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Number of Employees</p>
                  <p className="text-text-primary">{applicant.numberOfEmployees}</p>
                </div>
                {applicant.annualRevenue && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Annual Revenue</p>
                    <p className="text-text-primary">{applicant.annualRevenue}</p>
                  </div>
                )}
                {applicant.taxId && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Tax ID</p>
                    <p className="text-text-primary font-mono">{applicant.taxId}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Primary Contact */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Primary Contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Name</p>
                  <p className="text-text-primary">{applicant.primaryContact.name}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Title</p>
                  <p className="text-text-primary">{applicant.primaryContact.title}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Email</p>
                  <p className="text-text-primary">{applicant.primaryContact.email}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Phone</p>
                  <p className="text-text-primary">{applicant.primaryContact.phone}</p>
                </div>
              </div>
            </Card>

            {/* Shareholders */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Shareholders</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-dark">
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Date of Birth
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Passport Number
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Nationality
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Percentage
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Type
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        KYC Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicant.shareholders.map((shareholder) => (
                      <tr
                        key={shareholder.id}
                        className="border-b border-border-dark hover:bg-card-dark/50"
                      >
                        <td className="py-3 px-4 text-text-primary">{shareholder.name}</td>
                        <td className="py-3 px-4 text-text-primary">
                          {shareholder.dateOfBirth === 'N/A'
                            ? 'N/A'
                            : formatDate(shareholder.dateOfBirth)}
                        </td>
                        <td className="py-3 px-4 text-text-primary font-mono">
                          {shareholder.passportNumber === 'N/A'
                            ? 'N/A'
                            : shareholder.passportNumber}
                        </td>
                        <td className="py-3 px-4 text-text-primary">{shareholder.nationality}</td>
                        <td className="py-3 px-4 text-text-primary">{shareholder.percentage}%</td>
                        <td className="py-3 px-4 text-text-primary">{shareholder.type}</td>
                        <td className="py-3 px-4">
                          <StatusBadge
                            status={kycStatusMap[shareholder.kycStatus].type}
                            label={kycStatusMap[shareholder.kycStatus].label}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Directors */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Directors</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-dark">
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Date of Birth
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Passport Number
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Nationality
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        Title
                      </th>
                      <th className="text-left py-3 px-4 text-text-secondary text-sm font-medium">
                        KYC Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicant.directors.map((director) => (
                      <tr
                        key={director.id}
                        className="border-b border-border-dark hover:bg-card-dark/50"
                      >
                        <td className="py-3 px-4 text-text-primary">{director.name}</td>
                        <td className="py-3 px-4 text-text-primary">
                          {formatDate(director.dateOfBirth)}
                        </td>
                        <td className="py-3 px-4 text-text-primary font-mono">
                          {director.passportNumber}
                        </td>
                        <td className="py-3 px-4 text-text-primary">{director.nationality}</td>
                        <td className="py-3 px-4 text-text-primary">{director.title}</td>
                        <td className="py-3 px-4">
                          <StatusBadge
                            status={kycStatusMap[director.kycStatus].type}
                            label={kycStatusMap[director.kycStatus].label}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Ownership Structure */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Ownership Structure</h3>
              <OwnershipStructureChart structure={applicant.ownershipStructure} />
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
                      <span className="material-symbols-outlined text-text-secondary">
                        description
                      </span>
                      <div>
                        <p className="text-text-primary font-medium">{doc.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-text-secondary text-xs">{doc.type}</p>
                          {doc.size && (
                            <>
                              <span className="text-text-secondary">•</span>
                              <p className="text-text-secondary text-xs">{doc.size}</p>
                            </>
                          )}
                          <span className="text-text-secondary">•</span>
                          <p className="text-text-secondary text-xs">
                            {formatDateTime(doc.uploadedAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge
                        status={docStatusMap[doc.status].type}
                        label={docStatusMap[doc.status].label}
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
                <button
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={applicant.status === 'Approved'}
                >
                  <span className="material-symbols-outlined text-lg">check_circle</span>
                  Approve Application
                </button>
                <button
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary hover:bg-card-dark/80 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={applicant.status === 'Rejected'}
                >
                  <span className="material-symbols-outlined text-lg">cancel</span>
                  Reject Application
                </button>
                <button
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary hover:bg-card-dark/80 transition-colors text-sm font-medium"
                >
                  <span className="material-symbols-outlined text-lg">person_add</span>
                  Assign Reviewer
                </button>
                
                {/* 导出报告按钮 - 仅在已完成状态显示 */}
                {isCompleted && (
                  <button
                    onClick={handleExportReport}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
                  >
                    <span className="material-symbols-outlined text-lg">download</span>
                    Export Report
                  </button>
                )}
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
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Risk Score</p>
                  <p className="text-text-primary font-medium">{applicant.riskScore}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Assigned To</p>
                  <p className="text-text-primary">{applicant.assignedTo}</p>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Submission Date</p>
                  <p className="text-text-primary">{formatDate(applicant.submissionDate)}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
