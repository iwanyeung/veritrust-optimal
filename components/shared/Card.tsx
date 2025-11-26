import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    // 根据原始HTML设计和设计规范：rounded-xl bg-card-dark p-8 shadow-2xl shadow-black/20 border border-border-dark
    const baseStyles = 'rounded-xl bg-card-dark border border-border-dark shadow-2xl shadow-black/20';
    
    const variants = {
      default: '',
      elevated: '',
    };

    return (
      <div
        ref={ref}
        className={clsx(baseStyles, variants[variant], className)}
        style={{ 
          minWidth: '0', 
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box'
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
