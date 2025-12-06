'use client';

import { clsx } from 'clsx';

export interface ComplianceAlert {
  id: string;
  priority: 'high' | 'medium' | 'info';
  title: string;
  description: string;
  partnerName?: string;
  expiryDate?: string;
  actionRequired?: boolean;
}

interface ComplianceAlertCardProps {
  alert: ComplianceAlert;
  onReview?: (id: string) => void;
  onDismiss?: (id: string) => void;
}

const priorityConfig = {
  high: {
    borderColor: 'border-status-red',
    icon: 'error',
    iconColor: 'text-status-red',
  },
  medium: {
    borderColor: 'border-status-orange',
    icon: 'warning',
    iconColor: 'text-status-orange',
  },
  info: {
    borderColor: 'border-[#06B6D4]',
    icon: 'info',
    iconColor: 'text-[#06B6D4]',
  },
};

export function ComplianceAlertCard({
  alert,
  onReview,
  onDismiss,
}: ComplianceAlertCardProps) {
  const config = priorityConfig[alert.priority];

  return (
    <div
      className={clsx(
        'rounded-lg border-l-4 bg-card-dark p-4 shadow-sm',
        config.borderColor
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={clsx(
            'material-symbols-outlined mt-1 flex-shrink-0',
            config.iconColor
          )}
        >
          {config.icon}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
            {alert.title}
          </p>
          <p className="mt-1 text-sm text-text-secondary" style={{ width: '100%', minWidth: '0' }}>
            {alert.description}
          </p>
          <div className="mt-3 flex gap-2">
            {onReview && (
              <button
                onClick={() => onReview(alert.id)}
                className="rounded bg-[#06B6D4] px-3 py-1 text-xs font-bold text-background-dark transition-colors hover:bg-[#06B6D4]/90"
              >
                Review
              </button>
            )}
            {onDismiss && (
              <button
                onClick={() => onDismiss(alert.id)}
                className="rounded bg-white/10 px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-white/20"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
