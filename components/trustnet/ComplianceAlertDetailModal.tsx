'use client';

import { ComplianceAlert } from './ComplianceAlertCard';
import { clsx } from 'clsx';

interface ComplianceAlertDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  alert: ComplianceAlert | null;
}

const priorityConfig = {
  high: {
    icon: 'error',
    bg: 'bg-status-red/20',
    text: 'text-status-red',
    border: 'border-status-red',
    label: 'High Priority',
    urgency: 'Immediate action required',
  },
  medium: {
    icon: 'warning',
    bg: 'bg-status-orange/20',
    text: 'text-status-orange',
    border: 'border-status-orange',
    label: 'Medium Priority',
    urgency: 'Action required soon',
  },
  info: {
    icon: 'info',
    bg: 'bg-[#06B6D4]/20',
    text: 'text-[#06B6D4]',
    border: 'border-[#06B6D4]',
    label: 'Information',
    urgency: 'For your information',
  },
};

export function ComplianceAlertDetailModal({
  isOpen,
  onClose,
  alert,
}: ComplianceAlertDetailModalProps) {
  if (!isOpen || !alert) return null;

  const config = priorityConfig[alert.priority];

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
        <div className={clsx('flex items-center justify-between p-6 border-b flex-shrink-0', config.border)}>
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
                {alert.title}
              </h3>
              <p className={clsx('text-sm mt-0.5', config.text)} style={{ width: '100%', minWidth: '0' }}>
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
            {/* Alert Description */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-text-secondary text-xl">description</span>
                <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">Description</h4>
              </div>
              <p className="text-text-primary text-base leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                {alert.description}
              </p>
            </div>

            {/* Partner Information */}
            {alert.partnerName && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-text-secondary text-xl">business</span>
                  <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">Partner</h4>
                </div>
                <p className="text-text-primary text-base" style={{ width: '100%', minWidth: '0' }}>
                  {alert.partnerName}
                </p>
              </div>
            )}

            {/* Expiry Date */}
            {alert.expiryDate && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-text-secondary text-xl">calendar_today</span>
                  <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">Expiry Date</h4>
                </div>
                <p className="text-text-primary text-base" style={{ width: '100%', minWidth: '0' }}>
                  {new Date(alert.expiryDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            )}

            {/* Priority Information */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-text-secondary text-xl">priority_high</span>
                <h4 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">Priority</h4>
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
                <span className="text-text-secondary text-sm">{config.urgency}</span>
              </div>
            </div>

            {/* Action Required Section */}
            {alert.actionRequired && (
              <div className={clsx('border rounded-lg p-4', config.bg, config.border)}>
                <div className="flex items-start gap-3">
                  <span className={clsx('material-symbols-outlined text-xl flex-shrink-0', config.text)}>
                    {alert.priority === 'high' ? 'error' : alert.priority === 'medium' ? 'warning' : 'info'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h4 className={clsx('text-sm font-semibold mb-1', config.text)} style={{ width: '100%', minWidth: '0' }}>
                      Action Required
                    </h4>
                    {alert.priority === 'high' && (
                      <p className="text-sm text-text-secondary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                        This is a high-priority alert that requires immediate attention. Please review the details above and take appropriate action as soon as possible.
                      </p>
                    )}
                    {alert.priority === 'medium' && (
                      <p className="text-sm text-text-secondary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                        This alert requires your attention. Please review and address within the recommended timeframe.
                      </p>
                    )}
                    {alert.priority === 'info' && (
                      <p className="text-sm text-text-secondary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                        This is an informational alert. No immediate action is required, but please review the details.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Recommended Actions */}
            {alert.priority === 'high' && alert.expiryDate && (
              <div className="bg-status-red/10 border border-status-red/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-status-red text-xl flex-shrink-0">lightbulb</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-status-red mb-2" style={{ width: '100%', minWidth: '0' }}>
                      Recommended Actions
                    </h4>
                    <ul className="space-y-2 text-sm text-text-secondary">
                      <li className="flex items-start gap-2">
                        <span className="text-status-red mt-0.5">•</span>
                        <span style={{ width: '100%', minWidth: '0' }}>
                          Contact the partner to initiate certificate renewal process
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-status-red mt-0.5">•</span>
                        <span style={{ width: '100%', minWidth: '0' }}>
                          Review all compliance requirements before renewal
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-status-red mt-0.5">•</span>
                        <span style={{ width: '100%', minWidth: '0' }}>
                          Set up reminders for follow-up actions
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {alert.priority === 'medium' && (
              <div className="bg-status-orange/10 border border-status-orange/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-status-orange text-xl flex-shrink-0">lightbulb</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-status-orange mb-2" style={{ width: '100%', minWidth: '0' }}>
                      Recommended Actions
                    </h4>
                    <ul className="space-y-2 text-sm text-text-secondary">
                      <li className="flex items-start gap-2">
                        <span className="text-status-orange mt-0.5">•</span>
                        <span style={{ width: '100%', minWidth: '0' }}>
                          Review the regulatory guidance and assess impact on your operations
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-status-orange mt-0.5">•</span>
                        <span style={{ width: '100%', minWidth: '0' }}>
                          Update relevant policy documents as needed
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-status-orange mt-0.5">•</span>
                        <span style={{ width: '100%', minWidth: '0' }}>
                          Notify relevant team members about the changes
                        </span>
                      </li>
                    </ul>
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
            className="px-4 py-2 rounded-lg border border-border-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium whitespace-nowrap"
          >
            Dismiss
          </button>
          <button
            onClick={() => {
              // In production, this would navigate to the relevant page or perform an action
              window.alert(`Taking action on: ${alert.title}`);
              onClose();
            }}
            className={clsx(
              'px-4 py-2 rounded-lg text-background-dark hover:opacity-90 transition-colors text-sm font-bold whitespace-nowrap',
              alert.priority === 'high' ? 'bg-status-red' : alert.priority === 'medium' ? 'bg-status-orange' : 'bg-[#06B6D4]'
            )}
          >
            Take Action
          </button>
        </div>
      </div>
    </div>
  );
}
