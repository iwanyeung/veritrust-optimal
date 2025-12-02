import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

export type StatusType = 'success' | 'warning' | 'error' | 'info' | 'pending';

export interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status: StatusType;
  label: string;
}

const statusStyles: Record<StatusType, { bg: string; text: string; dot: string }> = {
  success: {
    bg: 'bg-status-green/10',
    text: 'text-status-green',
    dot: 'bg-status-green',
  },
  warning: {
    bg: 'bg-status-orange/10',
    text: 'text-status-orange',
    dot: 'bg-status-orange',
  },
  error: {
    bg: 'bg-status-red/10',
    text: 'text-status-red',
    dot: 'bg-status-red',
  },
  info: {
    bg: 'bg-status-blue/10',
    text: 'text-status-blue',
    dot: 'bg-status-blue',
  },
  pending: {
    bg: 'bg-text-secondary/20',
    text: 'text-text-secondary',
    dot: 'bg-text-secondary',
  },
};

export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ className, status, label, ...props }, ref) => {
    const styles = statusStyles[status];

    return (
      <span
        ref={ref}
        className={clsx(
          'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium',
          styles.bg,
          styles.text,
          className
        )}
        {...props}
      >
        <span className={clsx('size-1.5 rounded-full', styles.dot)}></span>
        {label}
      </span>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';

