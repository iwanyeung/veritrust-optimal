'use client';

import { useMemo } from 'react';
import { clsx } from 'clsx';

export interface CalendarEvent {
  id: string;
  date: Date;
  type: 'proof_update' | 'reg_due' | 'policy_review' | 'certificate_expiry';
  title: string;
  description?: string;
}

interface ComplianceCalendarProps {
  events: CalendarEvent[];
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
}

const eventTypeConfig = {
  proof_update: {
    bg: 'bg-status-orange/20',
    text: 'text-status-orange',
  },
  reg_due: {
    bg: 'bg-status-green/20',
    text: 'text-status-green',
  },
  policy_review: {
    bg: 'bg-[#06B6D4]/20',
    text: 'text-[#06B6D4]',
  },
  certificate_expiry: {
    bg: 'bg-status-red/20',
    text: 'text-status-red',
  },
};

const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function ComplianceCalendar({
  events,
  currentMonth,
  onMonthChange,
  onEventClick,
}: ComplianceCalendarProps) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // 获取月份的第一天和最后一天
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // 获取上个月的最后几天（用于填充日历开始）
  const prevMonth = new Date(year, month - 1, 0);
  const daysInPrevMonth = prevMonth.getDate();

  // 生成日历日期数组
  const calendarDays = useMemo(() => {
    const days: Array<{
      date: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      events: CalendarEvent[];
    }> = [];

    // 上个月的日期
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const date = daysInPrevMonth - i;
      const dateObj = new Date(year, month - 1, date);
      const dateKey = `${dateObj.getFullYear()}-${dateObj.getMonth()}-${dateObj.getDate()}`;
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        events: events.filter((e) => {
          const eDate = new Date(e.date);
          const eDateKey = `${eDate.getFullYear()}-${eDate.getMonth()}-${eDate.getDate()}`;
          return eDateKey === dateKey;
        }),
      });
    }

    // 当前月的日期
    const today = new Date();
    for (let date = 1; date <= daysInMonth; date++) {
      const dateObj = new Date(year, month, date);
      const dateKey = `${dateObj.getFullYear()}-${dateObj.getMonth()}-${dateObj.getDate()}`;
      const isToday =
        date === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();

      days.push({
        date,
        isCurrentMonth: true,
        isToday,
        events: events.filter((e) => {
          const eDate = new Date(e.date);
          const eDateKey = `${eDate.getFullYear()}-${eDate.getMonth()}-${eDate.getDate()}`;
          return eDateKey === dateKey;
        }),
      });
    }

    // 下个月的日期（填充到42天，6周）
    const remainingDays = 42 - days.length;
    for (let date = 1; date <= remainingDays; date++) {
      const dateObj = new Date(year, month + 1, date);
      const dateKey = `${dateObj.getFullYear()}-${dateObj.getMonth()}-${dateObj.getDate()}`;
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        events: events.filter((e) => {
          const eDate = new Date(e.date);
          const eDateKey = `${eDate.getFullYear()}-${eDate.getMonth()}-${eDate.getDate()}`;
          return eDateKey === dateKey;
        }),
      });
    }

    return days;
  }, [year, month, events]);

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const handlePrevMonth = () => {
    const newDate = new Date(year, month - 1, 1);
    onMonthChange(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(year, month + 1, 1);
    onMonthChange(newDate);
  };

  return (
    <div className="rounded-lg bg-card-dark p-4 pb-6">
      <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-tight text-text-primary" style={{ width: '100%', minWidth: '0' }}>
          Compliance Calendar
        </h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handlePrevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-text-secondary transition-colors hover:bg-white/10"
          >
            <span className="material-symbols-outlined text-xl">chevron_left</span>
          </button>
          <p className="w-28 text-center text-sm font-semibold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
            {monthNames[month]} {year}
          </p>
          <button
            onClick={handleNextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-text-secondary transition-colors hover:bg-white/10"
          >
            <span className="material-symbols-outlined text-xl">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-px text-center text-xs text-text-secondary">
        {weekDays.map((day) => (
          <div key={day} className="py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px border-t border-l border-border-dark bg-border-dark overflow-x-auto">
        {calendarDays.map((day, index) => (
          <div
            key={index}
            className={clsx(
              'relative h-16 sm:h-20 bg-card-dark p-1 text-right',
              !day.isCurrentMonth && 'text-text-secondary'
            )}
          >
            {day.isToday ? (
              <div className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#06B6D4] text-white text-sm font-semibold">
                {day.date}
              </div>
            ) : (
              <span className="text-text-primary">{day.date}</span>
            )}
            {day.events.length > 0 && (
              <div className="mt-1 space-y-1">
                {day.events.slice(0, 2).map((event) => (
                  <div
                    key={event.id}
                    className={clsx(
                      'cursor-pointer rounded p-1 text-left text-xs font-medium truncate',
                      eventTypeConfig[event.type].bg,
                      eventTypeConfig[event.type].text
                    )}
                    onClick={() => onEventClick?.(event)}
                    title={event.title}
                    style={{ width: '100%', minWidth: '0' }}
                  >
                    {event.title}
                  </div>
                ))}
                {day.events.length > 2 && (
                  <div className="text-xs text-text-secondary truncate" style={{ width: '100%', minWidth: '0' }}>
                    +{day.events.length - 2} more
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
