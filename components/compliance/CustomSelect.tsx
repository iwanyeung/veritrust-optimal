'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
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
  buttonClassName?: string;
  textCentered?: boolean;
  disabled?: boolean;
}

export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  className,
  buttonClassName,
  textCentered = false,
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

  // 直接计算 selectedOption - React 会在 value 变化时自动重新渲染
  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // 计算弹出层位置 - 使用 requestAnimationFrame 确保 DOM 已更新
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
      // 先关闭菜单
      setIsOpen(false);
      // 然后更新值 - 确保在同一个事件循环中执行
      onChange(optionValue);
    }
  };

  const calculatePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      // 计算下拉菜单的最小宽度，确保能容纳最长的选项文字
      const minPopupWidth = Math.max(rect.width, 200);
      // 计算实际需要的宽度（基于选项文字长度）
      const maxOptionWidth = Math.max(
        ...options.map(opt => {
          // 估算文字宽度（每个字符约 8px，加上 padding）
          return opt.label.length * 8 + 60;
        }),
        minPopupWidth
      );
      const popupWidth = Math.min(maxOptionWidth, 400); // 最大宽度限制为 400px
      const popupHeight = Math.min(options.length * 40 + 8, 240);
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const spaceOnRight = viewportWidth - rect.right;
      const spaceOnLeft = rect.left;
      const spaceOnBottom = viewportHeight - rect.bottom;
      const spaceOnTop = rect.top;
      
      // 水平定位：如果右侧空间不足，从右侧对齐
      const horizontalPosition = spaceOnRight < popupWidth && spaceOnLeft > spaceOnRight
        ? { left: undefined, right: viewportWidth - rect.right }
        : { left: rect.left, right: undefined };
      
      // 垂直定位：如果下方空间不足，显示在上方
      const verticalPosition = spaceOnBottom < popupHeight && spaceOnTop > spaceOnBottom
        ? { top: undefined, bottom: viewportHeight - rect.top }
        : { top: rect.bottom + 4, bottom: undefined };
      
      setPopupPosition({
        ...horizontalPosition,
        ...verticalPosition,
        width: popupWidth, // 添加宽度到位置对象中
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
            // 如果正在打开，立即计算位置
            if (!isOpen) {
              requestAnimationFrame(() => {
                calculatePosition();
              });
            }
          }
        }}
        className={clsx(
          'flex items-center w-full rounded-lg relative',
          textCentered ? 'justify-center' : 'justify-between',
          'bg-card-dark border border-border-dark',
          'text-text-primary text-sm',
          'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50',
          'transition-colors duration-200',
          'hover:border-primary/50',
          disabled && 'opacity-50 cursor-not-allowed',
          isOpen && 'border-primary/50 ring-2 ring-primary/50',
          // 默认样式
          buttonClassName || 'px-4 py-2.5 gap-3'
        )}
      >
        <span 
          className={clsx(
            textCentered ? 'text-center' : 'flex-shrink-0',
            'whitespace-nowrap',
            !selectedOption && 'text-text-secondary'
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          className={clsx(
            'material-symbols-outlined text-text-secondary text-base transition-transform duration-200 flex-shrink-0',
            isOpen && 'rotate-180',
            textCentered && 'absolute right-4'
          )}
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
          {/* Dropdown Menu - 使用 fixed 定位避免被父容器 overflow 裁剪 */}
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
                        ? 'bg-primary/20 text-primary'
                        : 'text-text-primary hover:bg-background-dark/50',
                      isDisabled && 'opacity-50 cursor-not-allowed',
                      'first:rounded-t-lg last:rounded-b-lg'
                    )}
                  >
                    {isSelected && (
                      <span className="material-symbols-outlined text-primary text-base flex-shrink-0">
                        check
                      </span>
                    )}
                    <span className={clsx('flex-1', !isSelected && 'ml-6')} style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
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

