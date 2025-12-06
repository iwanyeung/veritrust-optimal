'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { ComplianceAlertCard, ComplianceAlert } from '@/components/trustnet/ComplianceAlertCard';
import { ComplianceCalendar, CalendarEvent } from '@/components/trustnet/ComplianceCalendar';
import { NetworkRuleFeed, NetworkRule } from '@/components/trustnet/NetworkRuleFeed';
import { CalendarEventDetailModal } from '@/components/trustnet/CalendarEventDetailModal';
import { ComplianceAlertDetailModal } from '@/components/trustnet/ComplianceAlertDetailModal';
import { clsx } from 'clsx';

// Mock data
const mockAlerts: ComplianceAlert[] = [
  {
    id: '1',
    priority: 'high',
    title: 'Partner Certificate Expiring',
    description: "Certificate for 'Innovate Inc.' expires in 3 days. Immediate action required.",
    partnerName: 'Innovate Inc.',
    expiryDate: '2024-12-10',
    actionRequired: true,
  },
  {
    id: '2',
    priority: 'medium',
    title: 'EU GDPR Update',
    description: 'New regulatory guidance on data processing. Review policy documents.',
    actionRequired: true,
  },
  {
    id: '3',
    priority: 'info',
    title: 'New Partner Onboarded',
    description: "'Quantum Solutions' has completed the onboarding process successfully.",
    partnerName: 'Quantum Solutions',
  },
];

// 生成基于当前日期的日历事件
const generateMockCalendarEvents = (): CalendarEvent[] => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDate = today.getDate();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  
  // 确保日期在有效范围内
  const getValidDate = (dayOffset: number) => {
    const targetDate = currentDate + dayOffset;
    if (targetDate <= daysInMonth) {
      return targetDate;
    }
    return targetDate - daysInMonth; // 如果超出，放到下个月
  };
  
  return [
    {
      id: '1',
      date: new Date(currentYear, currentMonth, getValidDate(2)),
      type: 'proof_update',
      title: 'Proof Update',
      description: 'Update compliance proofs for Q4 2024 reporting. This includes updating verification documents and ensuring all proofs are current and valid.',
    },
    {
      id: '2',
      date: new Date(currentYear, currentMonth, getValidDate(5)),
      type: 'reg_due',
      title: 'Reg. Due',
      description: 'Quarterly regulatory filing is due. Please submit all required forms and documentation to the regulatory authority before the deadline.',
    },
    {
      id: '3',
      date: new Date(currentYear, currentMonth, getValidDate(10)),
      type: 'policy_review',
      title: 'Policy Review',
      description: 'Annual policy review meeting scheduled. All stakeholders should review the current compliance policies and prepare feedback for the review session.',
    },
    // 基于警报添加证书过期事件（3天后）
    {
      id: '4',
      date: new Date(currentYear, currentMonth, getValidDate(3)),
      type: 'certificate_expiry',
      title: 'Certificate Expiry',
      description: "Partner certificate for 'Innovate Inc.' will expire in 3 days. Immediate action required to renew the certificate to maintain compliance status.",
    },
  ];
};

const mockNetworkRules: NetworkRule[] = [
  {
    id: '1',
    category: 'regulatory',
    title: 'New Central Bank Screening Rule',
    description: 'Updated requirements for transaction monitoring for international transfers.',
    timestamp: '2 hours ago',
    source: 'Central Bank',
  },
  {
    id: '2',
    category: 'tax',
    title: 'Updated Tax Compliance Standard',
    description: 'New forms required for Q4 2023 reporting. See document library for details.',
    timestamp: '1 day ago',
    source: 'Tax Authority',
  },
  {
    id: '3',
    category: 'policy',
    title: 'Partner Onboarding Policy Change',
    description: 'Minimum required insurance coverage has been increased for all new partners.',
    timestamp: '3 days ago',
    source: 'Network Policy',
  },
  {
    id: '4',
    category: 'regulatory',
    title: 'EU GDPR Data Processing Update',
    description: 'New guidelines for cross-border data transfers within the European Union.',
    timestamp: '5 hours ago',
    source: 'EU Regulatory Body',
  },
  {
    id: '5',
    category: 'screening',
    title: 'Enhanced KYC Verification Requirements',
    description: 'Additional identity verification steps required for high-risk transactions.',
    timestamp: '6 hours ago',
    source: 'Compliance Office',
  },
  {
    id: '6',
    category: 'tax',
    title: 'Annual Tax Filing Deadline Reminder',
    description: 'Annual tax filing deadline approaching. Ensure all documents are prepared.',
    timestamp: '1 day ago',
    source: 'Tax Authority',
  },
  {
    id: '7',
    category: 'policy',
    title: 'Network Security Policy Update',
    description: 'Updated security protocols for data sharing between network partners.',
    timestamp: '2 days ago',
    source: 'Network Policy',
  },
  {
    id: '8',
    category: 'regulatory',
    title: 'Anti-Money Laundering (AML) Rule Changes',
    description: 'Revised AML screening procedures for international business transactions.',
    timestamp: '2 days ago',
    source: 'Financial Authority',
  },
  {
    id: '9',
    category: 'screening',
    title: 'Sanctions List Update',
    description: 'Updated sanctions list with new entities. Review and update screening filters.',
    timestamp: '3 days ago',
    source: 'Compliance Office',
  },
  {
    id: '10',
    category: 'tax',
    title: 'Quarterly Tax Reporting Requirements',
    description: 'New quarterly reporting requirements for multinational corporations.',
    timestamp: '4 days ago',
    source: 'Tax Authority',
  },
];

export default function ComplianceSyncPage() {
  const [alerts, setAlerts] = useState<ComplianceAlert[]>(mockAlerts);
  const [selectedPriority, setSelectedPriority] = useState<'all' | 'high' | 'medium' | 'info'>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(generateMockCalendarEvents());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<ComplianceAlert | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);

  // Filter alerts by priority
  const filteredAlerts =
    selectedPriority === 'all'
      ? alerts
      : alerts.filter((alert) => alert.priority === selectedPriority);

  const handleAlertReview = (id: string) => {
    const alert = alerts.find((a) => a.id === id);
    if (alert) {
      setSelectedAlert(alert);
      setShowAlertModal(true);
    }
  };

  const handleAlertDismiss = (id: string) => {
    setAlerts(alerts.filter((alert) => alert.id !== id));
  };

  const handleMonthChange = (date: Date) => {
    setCurrentMonth(date);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  const handleRuleClick = (rule: NetworkRule) => {
    // In production, this would navigate to rule detail page
    console.log('Rule clicked:', rule);
  };

  const handleFilterChange = (category: string) => {
    // Filter logic is handled in NetworkRuleFeed component
    console.log('Filter changed:', category);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#06B6D4]/20 px-8 py-4 bg-gradient-to-r from-[#0F1B2E]/80 to-[#0A0F1F]/80 backdrop-blur-sm">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1 className="text-[#06B6D4] text-3xl font-bold leading-tight tracking-tight" style={{ width: '100%', minWidth: '0' }}>
              Dynamic Compliance Synchronization
            </h1>
          </div>
          <p className="text-text-secondary text-base font-normal leading-normal" style={{ width: '100%', minWidth: '0' }}>
            Monitor network compliance status and receive proactive alerts.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-lg">
              search
            </span>
            <input
              className="w-full rounded border-0 bg-card-dark py-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-[#06B6D4] focus:ring-offset-2 focus:ring-offset-background-dark focus:outline-none"
              placeholder="Search partners, rules..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="w-full max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
            {/* Left Column - Proactive Alerts */}
            <section className="lg:col-span-4">
              <div className="mb-4">
                <h2 className="text-xl font-bold tracking-tight text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                  Proactive Alerts ({alerts.length})
                </h2>
              </div>

              {/* Priority Filter Chips */}
              <div className="mb-4 flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedPriority('all')}
                  className={clsx(
                    'flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-full px-3 text-sm font-medium transition-colors',
                    selectedPriority === 'all'
                      ? 'border border-[#06B6D4]/50 bg-[#06B6D4]/20 text-[#06B6D4]'
                      : 'border border-transparent bg-card-dark text-text-secondary hover:bg-white/10'
                  )}
                >
                  All
                </button>
                <button
                  onClick={() => setSelectedPriority('high')}
                  className={clsx(
                    'flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-full px-3 text-sm font-medium transition-colors',
                    selectedPriority === 'high'
                      ? 'border border-status-red/50 bg-status-red/20 text-status-red'
                      : 'border border-transparent bg-card-dark text-text-secondary hover:bg-white/10'
                  )}
                >
                  High Priority
                </button>
                <button
                  onClick={() => setSelectedPriority('medium')}
                  className={clsx(
                    'flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-full px-3 text-sm font-medium transition-colors',
                    selectedPriority === 'medium'
                      ? 'border border-status-orange/50 bg-status-orange/20 text-status-orange'
                      : 'border border-transparent bg-card-dark text-text-secondary hover:bg-white/10'
                  )}
                >
                  Medium Priority
                </button>
                <button
                  onClick={() => setSelectedPriority('info')}
                  className={clsx(
                    'flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-full px-3 text-sm font-medium transition-colors',
                    selectedPriority === 'info'
                      ? 'border border-[#06B6D4]/50 bg-[#06B6D4]/20 text-[#06B6D4]'
                      : 'border border-transparent bg-card-dark text-text-secondary hover:bg-white/10'
                  )}
                >
                  Information
                </button>
              </div>

              {/* Alert Cards */}
              <div className="space-y-4">
                {filteredAlerts.length === 0 ? (
                  <Card className="p-6 text-center">
                    <span className="material-symbols-outlined text-text-secondary text-4xl mb-3 block">
                      notifications_off
                    </span>
                    <p className="text-text-secondary">No alerts found for the selected priority</p>
                  </Card>
                ) : (
                  filteredAlerts.map((alert) => (
                    <ComplianceAlertCard
                      key={alert.id}
                      alert={alert}
                      onReview={handleAlertReview}
                      onDismiss={handleAlertDismiss}
                    />
                  ))
                )}
              </div>
            </section>

            {/* Right Column - Calendar & Rule Feed */}
            <section className="space-y-4 sm:space-y-6 lg:col-span-8">
              {/* Compliance Calendar */}
              <ComplianceCalendar
                events={calendarEvents}
                currentMonth={currentMonth}
                onMonthChange={handleMonthChange}
                onEventClick={handleEventClick}
              />

              {/* Network Rule Feed */}
              <Card className="p-6">
                <NetworkRuleFeed
                  rules={mockNetworkRules}
                  onFilter={handleFilterChange}
                  onRuleClick={handleRuleClick}
                />
              </Card>
            </section>
          </div>
        </div>
      </div>

      {/* Calendar Event Detail Modal */}
      <CalendarEventDetailModal
        isOpen={showEventModal}
        onClose={() => {
          setShowEventModal(false);
          setSelectedEvent(null);
        }}
        event={selectedEvent}
      />

      {/* Compliance Alert Detail Modal */}
      <ComplianceAlertDetailModal
        isOpen={showAlertModal}
        onClose={() => {
          setShowAlertModal(false);
          setSelectedAlert(null);
        }}
        alert={selectedAlert}
      />
    </div>
  );
}
