'use client';

import React from 'react';
import { CorporateApplicant, RiskLevel, Status } from '@/lib/types';

interface ApplicantCardProps {
  applicant: CorporateApplicant;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onReview: (id: string) => void;
}

const getRiskColor = (riskLevel: RiskLevel) => {
  switch (riskLevel) {
    case 'Low':
      return 'text-green-400';
    case 'Medium':
      return 'text-orange-400';
    case 'High':
      return 'text-red-400';
  }
};

const getRiskBgColor = (riskLevel: RiskLevel) => {
  switch (riskLevel) {
    case 'Low':
      return 'text-green-400/20';
    case 'Medium':
      return 'text-orange-400/20';
    case 'High':
      return 'text-red-400/20';
  }
};

const getStatusColor = (status: Status) => {
  switch (status) {
    case 'KYC Pending':
      return 'bg-yellow-500/10 text-yellow-400';
    case 'In Review':
      return 'bg-blue-500/10 text-blue-400';
    case 'Approved':
      return 'bg-green-500/10 text-green-400';
    case 'Rejected':
      return 'bg-red-500/10 text-red-400';
    case 'Data Collection':
      return 'bg-purple-500/10 text-purple-400';
  }
};

const getStatusLabel = (status: Status) => {
  return status;
};

export default function ApplicantCard({
  applicant,
  isSelected,
  onSelect,
  onReview,
}: ApplicantCardProps) {
  const riskColor = getRiskColor(applicant.riskLevel);
  const statusColor = getStatusColor(applicant.status);
  const dashOffset = 100 - applicant.riskScore;

  const showReviewButton =
    applicant.status === 'KYC Pending' ||
    applicant.status === 'In Review' ||
    applicant.status === 'Data Collection';

  return (
    <div className="relative flex flex-col gap-2 rounded-xl border-white/10 bg-[#10172B] p-4 transition-all hover:border-white/20 hover:shadow-2xl hover:shadow-black/20">
      {/* Checkbox */}
      <input
        className="absolute left-3 top-3 size-4 cursor-pointer rounded border-border-dark bg-card-dark accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#10172B] z-10 transition-all hover:border-primary/50 checked:bg-primary checked:border-primary"
        style={{ accentColor: '#00FF85' }}
        type="checkbox"
        checked={isSelected}
        onChange={() => onSelect(applicant.id)}
        onBlur={(e) => e.target.blur()}
        aria-label={`Select ${applicant.companyName}`}
      />

      {/* Header: Company Name and Risk Level */}
      <div className="flex items-start justify-between pl-7">
        <div className="flex-1 min-w-0 pr-2">
          <p className="text-base font-bold text-white truncate">{applicant.companyName}</p>
          <p className="text-xs text-white/60">ID: {applicant.companyId}</p>
        </div>
        <div className="flex flex-col items-center gap-0.5 shrink-0">
          <p className={`text-[10px] font-medium ${riskColor}`}>
            {applicant.riskLevel.toUpperCase()} RISK
          </p>
          <div className="relative flex h-10 w-10 items-center justify-center">
            <svg
              className="h-full w-full -rotate-90"
              viewBox="0 0 36 36"
            >
              <circle
                className={`stroke-current ${getRiskBgColor(applicant.riskLevel)}`}
                cx="18"
                cy="18"
                fill="none"
                r="16"
                strokeWidth="3"
              />
              <circle
                className={`stroke-current ${riskColor} transition-all duration-500`}
                cx="18"
                cy="18"
                fill="none"
                r="16"
                strokeDasharray="100, 100"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
            <span className={`absolute text-xs font-bold ${riskColor}`}>
              {applicant.riskScore}
            </span>
          </div>
        </div>
      </div>

      {/* Stage */}
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-medium uppercase tracking-wider text-white/60">
          Stage
        </p>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusColor}`}
        >
          {getStatusLabel(applicant.status)}
        </span>
      </div>

      {/* Details */}
      <div className="space-y-1 text-xs">
        <p>
          <span className="text-white/60">Assigned to: </span>
          <span className="font-medium text-white">{applicant.assignedTo}</span>
        </p>
        <p>
          <span className="text-white/60">Submission: </span>
          <span className="font-medium text-white">
            {applicant.submissionDate}
          </span>
        </p>
      </div>

      {/* Action Button */}
      <button
        className={`mt-1 flex h-8 w-full items-center justify-center rounded-lg text-xs font-bold ${
          showReviewButton
            ? 'bg-primary text-[#0A0F1F]'
            : 'bg-white/10 text-white/80 hover:bg-white/20 font-medium'
        }`}
        onClick={() => onReview(applicant.id)}
      >
        {showReviewButton ? 'Review' : 'View Details'}
      </button>
    </div>
  );
}

