import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

export interface StatsCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon?: string;
}

export const StatsCard = forwardRef<HTMLDivElement, StatsCardProps>(
  ({ className, label, value, change, changeType = 'neutral', icon, ...props }, ref) => {
    const changeColorClass = {
      positive: 'text-primary',
      negative: 'text-red-500',
      neutral: 'text-text-secondary',
    }[changeType];

    return (
      <div
        ref={ref}
        className={clsx(
          'flex flex-col gap-2 rounded-lg p-6 bg-card-dark border border-border-dark',
          className
        )}
        {...props}
      >
        <p className="text-text-primary text-base font-medium leading-normal">{label}</p>
        <p className="text-text-primary text-3xl font-bold leading-tight tracking-tight">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        {change && (
          <p className={clsx('text-base font-medium leading-normal', changeColorClass)}>
            {change}
          </p>
        )}
      </div>
    );
  }
);

StatsCard.displayName = 'StatsCard';

