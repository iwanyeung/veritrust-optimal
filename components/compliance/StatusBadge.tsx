import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

export type StatusType = 'success' | 'warning' | 'error' | 'info' | 'pending';

export interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status: StatusType;
  label: string;
}

const statusStyles: Record<StatusType, { bg: string; text: string; border?: string }> = {
  success: {
    bg: 'bg-primary/20',
    text: 'text-primary',
  },
  warning: {
    bg: 'bg-amber-500/20',
    text: 'text-amber-500',
  },
  error: {
    bg: 'bg-red-500/20',
    text: 'text-red-500',
  },
  info: {
    bg: 'bg-blue-500/20',
    text: 'text-blue-500',
  },
  pending: {
    bg: 'bg-text-secondary/20',
    text: 'text-text-secondary',
  },
};

export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ className, status, label, ...props }, ref) => {
    const styles = statusStyles[status];

    return (
      <span
        ref={ref}
        className={clsx(
          'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium',
          styles.bg,
          styles.text,
          className
        )}
        {...props}
      >
        {label}
      </span>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';

