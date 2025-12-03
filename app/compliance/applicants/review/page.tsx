'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';

interface ReviewData {
  applicationId: string;
  applicantName: string;
  riskLevel: 'low' | 'medium' | 'high';
  aiRecommendation: {
    action: 'approve' | 'review' | 'reject';
    confidence: number;
    reasoning: string[];
    riskFactors: string[];
  };
  documents: Array<{
    id: string;
    name: string;
    type: string;
    status: 'verified' | 'pending' | 'flagged';
  }>;
}

const mockReviewData: ReviewData = {
  applicationId: 'APP-82345',
  applicantName: 'John Smith',
  riskLevel: 'low',
  aiRecommendation: {
    action: 'approve',
    confidence: 0.92,
    reasoning: [
      'All required documents are verified and match the provided information',
      'No adverse media or sanctions matches found',
      'Company registration is valid and active',
      'Financial records show consistent business operations',
    ],
    riskFactors: [],
  },
  documents: [
    {
      id: 'doc1',
      name: 'Passport.pdf',
      type: 'Identity Document',
      status: 'verified',
    },
    {
      id: 'doc2',
      name: 'Company_Registration.pdf',
      type: 'Business Document',
      status: 'verified',
    },
    {
      id: 'doc3',
      name: 'Bank_Statement.pdf',
      type: 'Financial Document',
      status: 'pending',
    },
  ],
};

const actionMap: Record<'approve' | 'review' | 'reject', { label: string; color: string; bgColor: string }> = {
  approve: { label: 'Approve', color: 'text-primary', bgColor: 'bg-primary/20' },
  review: { label: 'Review', color: 'text-amber-500', bgColor: 'bg-amber-500/20' },
  reject: { label: 'Reject', color: 'text-red-500', bgColor: 'bg-red-500/20' },
};

function ReviewPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [reviewData] = useState<ReviewData>(mockReviewData);
  const [selectedAction, setSelectedAction] = useState<'approve' | 'review' | 'reject' | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedAction) return;

    setIsSubmitting(true);
    // TODO: Implement submit logic
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);

    // Navigate back to applicants list
    router.push('/compliance/applicants');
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
            <h2 className="text-text-primary text-xl font-bold leading-tight">Review Application</h2>
            <p className="text-text-secondary text-sm">{reviewData.applicationId} - {reviewData.applicantName}</p>
          </div>
        </div>
        <StatusBadge
          status={reviewData.riskLevel === 'low' ? 'success' : reviewData.riskLevel === 'medium' ? 'warning' : 'error'}
          label={`${reviewData.riskLevel.charAt(0).toUpperCase() + reviewData.riskLevel.slice(1)} Risk`}
        />
      </header>

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* AI Recommendation */}
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-2xl">auto_awesome</span>
                  <div>
                    <h3 className="text-text-primary text-lg font-bold">AI Recommendation</h3>
                    <p className="text-text-secondary text-sm">
                      Confidence: {Math.round(reviewData.aiRecommendation.confidence * 100)}%
                    </p>
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-lg ${actionMap[reviewData.aiRecommendation.action].bgColor}`}>
                  <span className={`text-lg font-bold ${actionMap[reviewData.aiRecommendation.action].color}`}>
                    {actionMap[reviewData.aiRecommendation.action].label}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-2">Reasoning:</p>
                  <ul className="space-y-2">
                    {reviewData.aiRecommendation.reasoning.map((reason, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-sm mt-0.5">check_circle</span>
                        <span className="text-text-primary text-sm">{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {reviewData.aiRecommendation.riskFactors.length > 0 && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-2 text-red-500">Risk Factors:</p>
                    <ul className="space-y-2">
                      {reviewData.aiRecommendation.riskFactors.map((factor, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="material-symbols-outlined text-red-500 text-sm mt-0.5">warning</span>
                          <span className="text-text-primary text-sm">{factor}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Card>

            {/* Documents Review */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Documents Review</h3>
              <div className="space-y-3">
                {reviewData.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-card-dark border border-border-dark"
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

            {/* Review Notes */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Review Notes</h3>
              <textarea
                className="w-full min-h-[120px] px-4 py-3 rounded-lg bg-card-dark border border-border-dark text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                placeholder="Add your review notes here..."
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
              />
            </Card>
          </div>

          {/* Sidebar - Action Panel */}
          <div className="flex flex-col gap-6">
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">Review Decision</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setSelectedAction('approve')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedAction === 'approve'
                      ? 'border-primary bg-primary/20'
                      : 'border-border-dark bg-card-dark hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-xl">check_circle</span>
                    <div className="text-left">
                      <p className="text-text-primary font-bold">Approve</p>
                      <p className="text-text-secondary text-xs">Application meets all requirements</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedAction('review')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedAction === 'review'
                      ? 'border-amber-500 bg-amber-500/20'
                      : 'border-border-dark bg-card-dark hover:border-amber-500/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-amber-500 text-xl">rate_review</span>
                    <div className="text-left">
                      <p className="text-text-primary font-bold">Needs Review</p>
                      <p className="text-text-secondary text-xs">Requires additional verification</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedAction('reject')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedAction === 'reject'
                      ? 'border-red-500 bg-red-500/20'
                      : 'border-border-dark bg-card-dark hover:border-red-500/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-red-500 text-xl">cancel</span>
                    <div className="text-left">
                      <p className="text-text-primary font-bold">Reject</p>
                      <p className="text-text-secondary text-xs">Application does not meet requirements</p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-border-dark">
                <Button
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={handleSubmit}
                  disabled={!selectedAction || isSubmitting}
                  isLoading={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </Card>

            {/* AI Confidence Info */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold mb-4">AI Analysis</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Confidence Score</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-card-dark rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${reviewData.aiRecommendation.confidence * 100}%` }}
                      />
                    </div>
                    <span className="text-text-primary font-medium text-sm">
                      {Math.round(reviewData.aiRecommendation.confidence * 100)}%
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-text-secondary text-sm font-medium mb-1">Recommended Action</p>
                  <p className={`font-bold ${actionMap[reviewData.aiRecommendation.action].color}`}>
                    {actionMap[reviewData.aiRecommendation.action].label}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

export default function ReviewPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-text-secondary">Loading...</div>
      </div>
    }>
      <ReviewPageContent />
    </Suspense>
  );
}
