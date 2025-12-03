'use client';

import { useState, useRef, useEffect } from 'react';
import { clsx } from 'clsx';

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

export function DatePicker({ value, onChange, className, placeholder = 'Select date' }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const pickerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popupPosition, setPopupPosition] = useState<{
    top: number | undefined;
    bottom: number | undefined;
    left: number | undefined;
    right: number | undefined;
  }>({ 
    top: 0, 
    bottom: undefined,
    left: 0, 
    right: undefined
  });

  const selectedDate = value ? new Date(value) : null;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // 计算弹出层位置
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        const popupWidth = 288; // w-72 = 18rem = 288px
        const popupHeight = 380; // 估算高度
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const spaceOnRight = viewportWidth - rect.right;
        const spaceOnLeft = rect.left;
        const spaceOnBottom = viewportHeight - rect.bottom;
        const spaceOnTop = rect.top;
        
        // 水平定位：如果右侧空间不足，从右侧对齐
        const horizontalPosition: { left: number | undefined; right: number | undefined } = spaceOnRight < popupWidth && spaceOnLeft > spaceOnRight
          ? { left: undefined, right: viewportWidth - rect.right + window.scrollX }
          : { left: rect.left + window.scrollX, right: undefined };
        
        // 垂直定位：如果下方空间不足，显示在上方
        const verticalPosition: { top: number | undefined; bottom: number | undefined } = spaceOnBottom < popupHeight && spaceOnTop > spaceOnBottom
          ? { top: undefined, bottom: viewportHeight - rect.top + window.scrollY }
          : { top: rect.bottom + window.scrollY + 4, bottom: undefined };
        
        setPopupPosition({
          ...horizontalPosition,
          ...verticalPosition,
        });
      }
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDisplayDate = (date: Date | null): string => {
    if (!date) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleDateSelect = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    onChange(formatDate(newDate));
    setIsOpen(false);
  };

  const handleToday = () => {
    const today = new Date();
    onChange(formatDate(today));
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange('');
    setIsOpen(false);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth((prev) => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days: (number | null)[] = [];

  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Add days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const today = new Date();
  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return (
      day === selectedDate.getDate() &&
      currentMonth.getMonth() === selectedDate.getMonth() &&
      currentMonth.getFullYear() === selectedDate.getFullYear()
    );
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div ref={pickerRef} className={clsx('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'w-full h-10 rounded-lg border border-border-dark bg-card-dark',
          'text-sm text-text-primary px-3 text-left',
          'focus:border-primary focus:ring-2 focus:ring-primary/50 focus:outline-none',
          'transition-colors',
          'hover:border-primary/50',
          !value && 'text-text-secondary'
        )}
      >
        {selectedDate ? formatDisplayDate(selectedDate) : placeholder}
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          {/* Calendar Popup - 使用 fixed 定位避免被父容器 overflow 裁剪 */}
          <div 
            className="fixed z-50 w-72 rounded-lg bg-card-dark border border-border-dark shadow-2xl shadow-black/50 overflow-hidden"
            style={{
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
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border-dark">
              <button
                type="button"
                onClick={() => navigateMonth('prev')}
                className="p-1 rounded hover:bg-background-dark/50 text-text-secondary hover:text-text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-xl">chevron_left</span>
              </button>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-text-primary">
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigateMonth('next')}
                className="p-1 rounded hover:bg-background-dark/50 text-text-secondary hover:text-text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-xl">chevron_right</span>
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="p-4">
              {/* Day names */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {dayNames.map((day) => (
                  <div key={day} className="text-center text-xs font-medium text-text-secondary py-1">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar days */}
              <div className="grid grid-cols-7 gap-1">
                {days.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="aspect-square" />;
                  }

                  const isDayToday = isToday(day);
                  const isDaySelected = isSelected(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDateSelect(day)}
                      className={clsx(
                        'aspect-square rounded-lg text-sm font-medium transition-colors',
                        'hover:bg-primary/20 hover:text-primary',
                        isDayToday && !isDaySelected && 'bg-background-dark/50 text-text-primary',
                        isDaySelected && 'bg-primary text-background-dark hover:bg-primary/90',
                        !isDaySelected && !isDayToday && 'text-text-primary'
                      )}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-3 border-t border-border-dark">
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="px-3 py-1.5 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
              >
                Today
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

