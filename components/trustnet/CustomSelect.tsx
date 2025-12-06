'use client';

import { useState, useRef, useEffect } from 'react';
import { clsx } from 'clsx';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  className,
  disabled = false,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popupPosition, setPopupPosition] = useState<{
    top: number | undefined;
    bottom: number | undefined;
    left: number | undefined;
    right: number | undefined;
    width?: number;
  }>({ 
    top: 0, 
    bottom: undefined,
    left: 0, 
    right: undefined,
    width: undefined
  });

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      requestAnimationFrame(() => {
        calculatePosition();
      });
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, options.length]);

  const handleSelect = (optionValue: string) => {
    const option = options.find((opt) => opt.value === optionValue);
    if (option && !option.disabled) {
      setIsOpen(false);
      onChange(optionValue);
    }
  };

  const calculatePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const minPopupWidth = Math.max(rect.width, 200);
      const maxOptionWidth = Math.max(
        ...options.map(opt => opt.label.length * 8 + 60),
        minPopupWidth
      );
      const popupWidth = Math.min(maxOptionWidth, 400);
      const popupHeight = Math.min(options.length * 40 + 8, 240);
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const spaceOnRight = viewportWidth - rect.right;
      const spaceOnLeft = rect.left;
      const spaceOnBottom = viewportHeight - rect.bottom;
      const spaceOnTop = rect.top;
      
      const horizontalPosition = spaceOnRight < popupWidth && spaceOnLeft > spaceOnRight
        ? { left: undefined, right: viewportWidth - rect.right }
        : { left: rect.left, right: undefined };
      
      const verticalPosition = spaceOnBottom < popupHeight && spaceOnTop > spaceOnBottom
        ? { top: undefined, bottom: viewportHeight - rect.top }
        : { top: rect.bottom + 4, bottom: undefined };
      
      setPopupPosition({
        ...horizontalPosition,
        ...verticalPosition,
        width: popupWidth,
      });
    }
  };

  return (
    <div ref={selectRef} className={clsx('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
            if (!isOpen) {
              requestAnimationFrame(() => {
                calculatePosition();
              });
            }
          }
        }}
        className={clsx(
          'flex items-center justify-between gap-2 w-full px-3 py-2.5 rounded-md',
          'bg-card-dark border border-border-dark',
          'text-text-primary text-sm',
          'focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50 focus:border-[#06B6D4]',
          'transition-colors duration-200',
          'hover:border-[#06B6D4]/50',
          'overflow-hidden',
          disabled && 'opacity-50 cursor-not-allowed',
          isOpen && 'border-[#06B6D4]/50 ring-2 ring-[#06B6D4]/50'
        )}
        style={{ minWidth: '0' }}
      >
        <span 
          className={clsx(
            'flex-1 text-left truncate',
            !selectedOption && 'text-text-secondary'
          )}
          style={{ minWidth: '0' }}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          className={clsx(
            'material-symbols-outlined text-text-secondary text-lg transition-transform duration-200 flex-shrink-0',
            isOpen && 'rotate-180'
          )}
          style={{ fontSize: '20px', lineHeight: '1' }}
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          {/* Dropdown Menu */}
          <div 
            className="fixed z-50 rounded-lg bg-card-dark border border-border-dark shadow-2xl shadow-black/50 overflow-hidden"
            style={{
              width: popupPosition.width ? `${popupPosition.width}px` : `${buttonRef.current?.offsetWidth || 200}px`,
              minWidth: '200px',
              ...(popupPosition.top !== undefined 
                ? { top: `${popupPosition.top}px` }
                : { bottom: `${popupPosition.bottom}px` }
              ),
              ...(popupPosition.left !== undefined 
                ? { left: `${popupPosition.left}px` }
                : { right: `${popupPosition.right}px` }
              ),
            }}
          >
            <div className="max-h-60 overflow-y-auto custom-scrollbar">
              {options.map((option) => {
                const isSelected = option.value === value;
                const isDisabled = option.disabled;

                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelect(option.value)}
                    className={clsx(
                      'w-full px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150',
                      'flex items-center gap-2',
                      isSelected
                        ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                        : 'text-text-primary hover:bg-background-dark/50',
                      isDisabled && 'opacity-50 cursor-not-allowed',
                      'first:rounded-t-lg last:rounded-b-lg'
                    )}
                  >
                    {isSelected && (
                      <span className="material-symbols-outlined text-[#06B6D4] text-base flex-shrink-0">
                        check
                      </span>
                    )}
                    <span 
                      className={clsx('flex-1', !isSelected && 'ml-6')} 
                      style={{ wordBreak: 'break-word', whiteSpace: 'normal', width: '100%', minWidth: '0' }}
                    >
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
