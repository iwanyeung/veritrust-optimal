'use client';

import { CalendarEvent } from './ComplianceCalendar';
import { clsx } from 'clsx';

interface CalendarEventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: CalendarEvent | null;
}

const eventTypeConfig = {
  proof_update: {
    icon: 'update',
    bg: 'bg-status-orange/20',
    text: 'text-status-orange',
    label: 'Proof Update',
    description: 'A proof update is required for this compliance event.',
  },
  reg_due: {
    icon: 'description',
    bg: 'bg-status-green/20',
    text: 'text-status-green',
    label: 'Regulatory Due',
    description: 'A regulatory filing or submission is due on this date.',
  },
  policy_review: {
    icon: 'policy',
    bg: 'bg-[#06B6D4]/20',
    text: 'text-[#06B6D4]',
    label: 'Policy Review',
    description: 'A policy review is scheduled for this date.',
  },
  certificate_expiry: {
    icon: 'certificate',
    bg: 'bg-status-red/20',
    text: 'text-status-red',
    label: 'Certificate Expiry',
    description: 'A compliance certificate will expire on this date.',
  },
};

export function CalendarEventDetailModal({
  isOpen,
  onClose,
  event,
}: CalendarEventDetailModalProps) {
  if (!isOpen || !event) return null;

  const config = eventTypeConfig[event.type];
  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="rounded-xl bg-card-dark border border-border-dark shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        style={{
          width: '100%',
          maxWidth: '672px',
          minWidth: '0',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-dark flex-shrink-0">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div
              className={clsx(
                'rounded-lg p-2 flex items-center justify-center size-10 flex-shrink-0',
                config.bg,
                config.text
              )}
            >
              <span className="material-symbols-outlined">{config.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                {event.title}
              </h3>
              <p className="text-sm text-text-secondary mt-0.5" style={{ width: '100%', minWidth: '0' }}>
                {config.label}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary transition-colors p-2 rounded-lg hover:bg-background-dark/50 flex-shrink-0"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6" style={{ minWidth: '0' }}>
          <div className="space-y-6">
            {/* Event Date */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-text-secondary text-xl">calendar_today</span>
                <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">Event Date</h4>
              </div>
              <p className="text-text-primary text-base" style={{ width: '100%', minWidth: '0' }}>
                {formattedDate}
              </p>
            </div>

            {/* Event Description */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-text-secondary text-xl">info</span>
                <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">Description</h4>
              </div>
              <p className="text-text-primary text-base leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                {event.description || config.description}
              </p>
            </div>

            {/* Event Type Details */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-text-secondary text-xl">category</span>
                <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">Event Type</h4>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={clsx(
                    'px-3 py-1 rounded-full text-sm font-medium',
                    config.bg,
                    config.text
                  )}
                >
                  {config.label}
                </span>
              </div>
            </div>

            {/* Action Items (if applicable) */}
            {event.type === 'certificate_expiry' && (
              <div className="bg-status-red/10 border border-status-red/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-status-red text-xl flex-shrink-0">warning</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-status-red mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Action Required
                    </h4>
                    <p className="text-sm text-text-secondary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                      This certificate will expire soon. Please renew it before the expiration date to avoid compliance issues.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {event.type === 'reg_due' && (
              <div className="bg-status-green/10 border border-status-green/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-status-green text-xl flex-shrink-0">check_circle</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-status-green mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Submission Required
                    </h4>
                    <p className="text-sm text-text-secondary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                      Ensure all required documents and forms are prepared and submitted before the due date.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {event.type === 'policy_review' && (
              <div className="bg-[#06B6D4]/10 border border-[#06B6D4]/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#06B6D4] text-xl flex-shrink-0">description</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[#06B6D4] mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Review Scheduled
                    </h4>
                    <p className="text-sm text-text-secondary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                      A policy review has been scheduled. Please ensure all relevant stakeholders are notified and prepared.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {event.type === 'proof_update' && (
              <div className="bg-status-orange/10 border border-status-orange/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-status-orange text-xl flex-shrink-0">sync</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-status-orange mb-1" style={{ width: '100%', minWidth: '0' }}>
                      Update Required
                    </h4>
                    <p className="text-sm text-text-secondary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                      A proof update is required. Please review and update the relevant compliance proofs before this date.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-border-dark flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium whitespace-nowrap"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
