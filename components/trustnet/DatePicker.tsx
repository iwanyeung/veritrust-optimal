'use client';

import { useState, useRef, useEffect } from 'react';
import { clsx } from 'clsx';

interface DatePickerProps {
  value: string; // ISO date string (YYYY-MM-DD)
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  id?: string;
}

export function DatePicker({ value, onChange, className, placeholder = 'Select date', id }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const pickerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLButtonElement>(null);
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

  const selectedDate = value ? new Date(value + 'T00:00:00') : null;

  // Initialize current month from selected date if available
  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // Calculate popup position
      if (inputRef.current) {
        const rect = inputRef.current.getBoundingClientRect();
        const popupWidth = 288; // w-72 = 18rem = 288px
        const popupHeight = 380; // Estimated height
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const spaceOnRight = viewportWidth - rect.right;
        const spaceOnLeft = rect.left;
        const spaceOnBottom = viewportHeight - rect.bottom;
        const spaceOnTop = rect.top;
        
        // Horizontal positioning
        const horizontalPosition: { left: number | undefined; right: number | undefined } = spaceOnRight < popupWidth && spaceOnLeft > spaceOnRight
          ? { left: undefined, right: viewportWidth - rect.right }
          : { left: rect.left, right: undefined };
        
        // Vertical positioning
        const verticalPosition: { top: number | undefined; bottom: number | undefined } = spaceOnBottom < popupHeight && spaceOnTop > spaceOnBottom
          ? { top: undefined, bottom: viewportHeight - rect.top }
          : { top: rect.bottom + 4, bottom: undefined };
        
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
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}/${day}/${year}`;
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

  const navigateYear = (direction: 'prev' | 'next') => {
    setCurrentMonth((prev) => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setFullYear(prev.getFullYear() - 1);
      } else {
        newDate.setFullYear(prev.getFullYear() + 1);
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

  // Add days from previous month for display
  const prevMonthDays = getDaysInMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  for (let i = firstDay - 1; i >= 0; i--) {
    days[i] = prevMonthDays - i;
  }

  // Add days from next month for display
  const remainingCells = 42 - days.length; // 6 rows * 7 days
  for (let i = 1; i <= remainingCells; i++) {
    days.push(i);
  }

  const today = new Date();
  const isToday = (day: number | null, isPrevMonth: boolean, isNextMonth: boolean) => {
    if (day === null || isPrevMonth || isNextMonth) return false;
    return (
      day === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (day: number | null, isPrevMonth: boolean, isNextMonth: boolean) => {
    if (!selectedDate || day === null || isPrevMonth || isNextMonth) return false;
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
        ref={inputRef}
        id={id}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'flex items-center justify-between gap-2 w-full px-3 py-2.5 rounded-md',
          'bg-card-dark border border-border-dark',
          'text-text-primary text-sm',
          'focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50 focus:border-[#06B6D4]',
          'transition-colors duration-200',
          'hover:border-[#06B6D4]/50',
          'overflow-hidden',
          isOpen && 'border-[#06B6D4]/50 ring-2 ring-[#06B6D4]/50'
        )}
        style={{ minWidth: '0' }}
      >
        <span 
          className={clsx(
            'flex-1 text-left truncate',
            !selectedDate && 'text-text-secondary'
          )}
          style={{ minWidth: '0' }}
        >
          {selectedDate ? formatDisplayDate(selectedDate) : placeholder}
        </span>
        <span
          className="material-symbols-outlined text-text-secondary text-lg transition-transform duration-200 flex-shrink-0"
          style={{ fontSize: '20px', lineHeight: '1' }}
        >
          calendar_today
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
          {/* Calendar Popup */}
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
                aria-label="Previous month"
              >
                <span className="material-symbols-outlined text-xl">chevron_left</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateYear('prev')}
                  className="p-1 rounded hover:bg-background-dark/50 text-text-secondary hover:text-text-primary transition-colors"
                  aria-label="Previous year"
                >
                  <span className="material-symbols-outlined text-sm">expand_less</span>
                </button>
                <span className="text-sm font-semibold text-text-primary min-w-[120px] text-center">
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </span>
                <button
                  type="button"
                  onClick={() => navigateYear('next')}
                  className="p-1 rounded hover:bg-background-dark/50 text-text-secondary hover:text-text-primary transition-colors"
                  aria-label="Next year"
                >
                  <span className="material-symbols-outlined text-sm">expand_more</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigateMonth('next')}
                className="p-1 rounded hover:bg-background-dark/50 text-text-secondary hover:text-text-primary transition-colors"
                aria-label="Next month"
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
                  const isPrevMonth = index < firstDay;
                  const isNextMonth = index >= firstDay + daysInMonth;
                  const isDayToday = isToday(day, isPrevMonth, isNextMonth);
                  const isDaySelected = isSelected(day, isPrevMonth, isNextMonth);

                  if (day === null) {
                    return <div key={`empty-${index}`} className="aspect-square" />;
                  }

                  return (
                    <button
                      key={`${day}-${isPrevMonth ? 'prev' : isNextMonth ? 'next' : 'current'}-${index}`}
                      type="button"
                      onClick={() => !isPrevMonth && !isNextMonth && handleDateSelect(day)}
                      disabled={isPrevMonth || isNextMonth}
                      className={clsx(
                        'aspect-square rounded-lg text-sm font-medium transition-colors',
                        isPrevMonth || isNextMonth
                          ? 'text-text-secondary/50 cursor-not-allowed'
                          : 'text-text-primary cursor-pointer',
                        !isDaySelected && !isPrevMonth && !isNextMonth && 'hover:bg-[#06B6D4]/20 hover:text-[#06B6D4]',
                        isDayToday && !isDaySelected && !isPrevMonth && !isNextMonth && 'bg-background-dark/50',
                        isDaySelected && 'bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 font-semibold'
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
                className="px-3 py-1.5 text-sm text-[#06B6D4] hover:text-[#06B6D4]/80 font-medium transition-colors"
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
