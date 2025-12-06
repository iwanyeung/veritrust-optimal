import { InputHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

export interface ToggleSwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const ToggleSwitch = forwardRef<HTMLInputElement, ToggleSwitchProps>(
  ({ className, label, id, checked, onChange, ...props }, ref) => {
    return (
      <div className={clsx('flex items-center justify-between', className)}>
        {label && (
          <label
            htmlFor={id}
            className="text-sm text-text-primary cursor-pointer flex-1"
            style={{ width: '100%', minWidth: '0' }}
          >
            {label}
          </label>
        )}
        <label
          htmlFor={id}
          className="relative flex-shrink-0 cursor-pointer inline-block"
          style={{ width: '38px', height: '22px' }}
        >
          <input
            ref={ref}
            type="checkbox"
            id={id}
            className="sr-only"
            checked={checked}
            onChange={onChange}
            {...props}
          />
          <div
            className={clsx(
              'relative h-[22px] w-[38px] rounded-full transition-colors duration-200',
              checked ? 'bg-[#06B6D4]' : 'bg-gray-500'
            )}
          >
            <div
              className={clsx(
                'absolute top-[3px] h-4 w-4 rounded-full bg-white transition-transform duration-200',
                checked ? 'translate-x-4' : 'translate-x-0'
              )}
              style={{
                left: '3px',
              }}
            />
          </div>
        </label>
      </div>
    );
  }
);

ToggleSwitch.displayName = 'ToggleSwitch';
