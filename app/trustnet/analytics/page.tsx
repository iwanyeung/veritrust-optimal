'use client';

import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/shared/Card';

export default function TrustAnalyticsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('Last 6 Months');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Time period options
  const timePeriods = [
    'Last 7 Days',
    'Last 30 Days',
    'Last 3 Months',
    'Last 6 Months',
    'Last Year',
    'Custom Range',
  ];

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleSelectPeriod = (period: string) => {
    setSelectedPeriod(period);
    setIsDropdownOpen(false);
  };

  // Data configuration for different time periods
  const periodData: Record<string, {
    kpi: Array<{
      label: string;
      value: string;
      trend: string;
      trendIcon: string;
      trendColor: string;
    }>;
    barChart: {
      labels: string[];
      values: number[];
      maxValue: number;
    };
    lineChart: {
      labels: string[];
      values: number[];
      maxValue: number;
    };
  }> = {
    'Last 7 Days': {
      kpi: [
        {
          label: 'Total Cost Savings',
          value: '$45K',
          trend: '+2.1%',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Onboarding Time Reduction',
          value: '42%',
          trend: '+8% vs last week',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Total Verified Partners',
          value: '1,485',
          trend: '+12 new partners',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Automated Compliance',
          value: '320+',
          trend: '+45 events',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
      ],
      barChart: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        values: [5.2, 6.1, 5.8, 6.5, 7.2, 6.8, 7.5],
        maxValue: 8,
      },
      lineChart: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        values: [12, 15, 18, 20, 22, 25, 28],
        maxValue: 30,
      },
    },
    'Last 30 Days': {
      kpi: [
        {
          label: 'Total Cost Savings',
          value: '$185K',
          trend: '+3.8%',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Onboarding Time Reduction',
          value: '45%',
          trend: '+10% vs last month',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Total Verified Partners',
          value: '1,495',
          trend: '+35 new partners',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Automated Compliance',
          value: '1,450+',
          trend: '+280 events',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
      ],
      barChart: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        values: [42, 45, 48, 50],
        maxValue: 60,
      },
      lineChart: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        values: [85, 95, 105, 115],
        maxValue: 120,
      },
    },
    'Last 3 Months': {
      kpi: [
        {
          label: 'Total Cost Savings',
          value: '$580K',
          trend: '+4.5%',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Onboarding Time Reduction',
          value: '46%',
          trend: '+11% vs last quarter',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Total Verified Partners',
          value: '1,510',
          trend: '+65 new partners',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Automated Compliance',
          value: '4,200+',
          trend: '+850 events',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
      ],
      barChart: {
        labels: ['Month 1', 'Month 2', 'Month 3'],
        values: [180, 195, 205],
        maxValue: 250,
      },
      lineChart: {
        labels: ['Month 1', 'Month 2', 'Month 3'],
        values: [120, 135, 150],
        maxValue: 160,
      },
    },
    'Last 6 Months': {
      kpi: [
        {
          label: 'Total Cost Savings',
          value: '$1.2M',
          trend: '+5.2%',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Onboarding Time Reduction',
          value: '48%',
          trend: '+12% vs last period',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Total Verified Partners',
          value: '1,520',
          trend: '+85 new partners',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Automated Compliance',
          value: '8,900+',
          trend: '+1.5k events',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
      ],
      barChart: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        values: [420, 450, 480, 520, 550, 580],
        maxValue: 600,
      },
      lineChart: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        values: [80, 90, 100, 110, 120, 130],
        maxValue: 150,
      },
    },
    'Last Year': {
      kpi: [
        {
          label: 'Total Cost Savings',
          value: '$2.4M',
          trend: '+8.5%',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Onboarding Time Reduction',
          value: '52%',
          trend: '+15% vs last year',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Total Verified Partners',
          value: '1,580',
          trend: '+145 new partners',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Automated Compliance',
          value: '18,500+',
          trend: '+3.2k events',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
      ],
      barChart: {
        labels: ['Q1', 'Q2', 'Q3', 'Q4'],
        values: [550, 600, 650, 700],
        maxValue: 800,
      },
      lineChart: {
        labels: ['Q1', 'Q2', 'Q3', 'Q4'],
        values: [100, 115, 130, 145],
        maxValue: 160,
      },
    },
    'Custom Range': {
      kpi: [
        {
          label: 'Total Cost Savings',
          value: '$1.2M',
          trend: '+5.2%',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Onboarding Time Reduction',
          value: '48%',
          trend: '+12% vs last period',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Total Verified Partners',
          value: '1,520',
          trend: '+85 new partners',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
        {
          label: 'Automated Compliance',
          value: '8,900+',
          trend: '+1.5k events',
          trendIcon: 'trending_up',
          trendColor: 'text-[#06B6D4]',
        },
      ],
      barChart: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        values: [420, 450, 480, 520, 550, 580],
        maxValue: 600,
      },
      lineChart: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        values: [80, 90, 100, 110, 120, 130],
        maxValue: 150,
      },
    },
  };

  // Get current period data
  const currentData = periodData[selectedPeriod] || periodData['Last 6 Months'];
  const kpiData = currentData.kpi;
  const barChartData = currentData.barChart;
  const lineChartData = currentData.lineChart;

  // Helper function to format currency
  const formatCurrency = (value: number): string => {
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`;
    }
    return `$${value}`;
  };

  // Helper function to format Y-axis labels based on maxValue
  const formatYAxisLabel = (value: number, maxValue: number): string => {
    // Handle zero value
    if (value === 0) {
      return '$0';
    }
    // If maxValue is less than 100, values are in K units (e.g., 5.2 means 5.2K)
    if (maxValue < 100) {
      return `$${value.toFixed(1)}K`;
    }
    // Otherwise, use standard currency formatting
    return formatCurrency(value);
  };

  // Render bar chart dynamically
  const renderBarChart = () => {
    const { labels, values, maxValue } = barChartData;
    const chartWidth = 600;
    const chartHeight = 320;
    const padding = 60;
    const barWidth = (chartWidth - padding * 2) / labels.length - 20;
    const chartAreaHeight = chartHeight - padding * 2;
    const maxBarHeight = chartAreaHeight - 40;

    // Calculate Y-axis scale
    const yAxisSteps = 5;
    const stepValue = maxValue / yAxisSteps;

    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
        <defs>
          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Y-axis labels and grid lines */}
        {Array.from({ length: yAxisSteps + 1 }).map((_, i) => {
          const value = maxValue - (i * stepValue);
          const y = padding + (i * maxBarHeight / yAxisSteps);
          return (
            <g key={i}>
              <line
                x1={padding}
                y1={y}
                x2={chartWidth - padding}
                y2={y}
                stroke="#1f2937"
                strokeWidth="1"
                strokeDasharray="4,4"
              />
              <text
                x={padding - 10}
                y={y + 4}
                fill="#A0A0A0"
                fontSize="12"
                textAnchor="end"
                fontFamily="Inter"
              >
                {formatYAxisLabel(value, maxValue)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {labels.map((label, index) => {
          const value = values[index];
          const barHeight = (value / maxValue) * maxBarHeight;
          const x = padding + index * (barWidth + 20) + 20;
          const y = padding + maxBarHeight - barHeight;
          
          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill="url(#barGradient)"
                rx="4"
              />
              <text
                x={x + barWidth / 2}
                y={y - 5}
                fill="#E0E0E0"
                fontSize="11"
                textAnchor="middle"
                fontFamily="Inter"
              >
                {formatYAxisLabel(value, maxValue)}
              </text>
              <text
                x={x + barWidth / 2}
                y={chartHeight - padding + 20}
                fill="#A0A0A0"
                fontSize="11"
                textAnchor="middle"
                fontFamily="Inter"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <g transform="translate(60, 20)">
          <rect x="0" y="0" width="12" height="12" fill="url(#barGradient)" rx="2" />
          <text x="18" y="10" fill="#E0E0E0" fontSize="12" fontFamily="Inter">
            Duplicate KYC Elimination
          </text>
        </g>
      </svg>
    );
  };

  // Render line chart dynamically
  const renderLineChart = () => {
    const { labels, values, maxValue } = lineChartData;
    const chartWidth = 400;
    const chartHeight = 240;
    const padding = 40;
    const chartAreaWidth = chartWidth - padding * 2;
    const chartAreaHeight = chartHeight - padding * 2;

    // Calculate points
    const points = values.map((value, index) => {
      const x = padding + (index / (values.length - 1)) * chartAreaWidth;
      const y = padding + chartAreaHeight - (value / maxValue) * chartAreaHeight;
      return { x, y, value };
    });

    // Create path for line
    const linePath = points.map((point, index) => {
      return `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`;
    }).join(' ');

    // Create path for area
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${padding + chartAreaHeight} L ${points[0].x} ${padding + chartAreaHeight} Z`;

    // Y-axis steps
    const yAxisSteps = 4;
    const stepValue = maxValue / yAxisSteps;

    return (
      <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Grid lines and Y-axis labels */}
        <line x1={padding} y1={padding} x2={padding} y2={padding + chartAreaHeight} stroke="#1f2937" strokeWidth="2" />
        <line x1={padding} y1={padding + chartAreaHeight} x2={padding + chartAreaWidth} y2={padding + chartAreaHeight} stroke="#1f2937" strokeWidth="2" />
        
        {Array.from({ length: yAxisSteps + 1 }).map((_, i) => {
          const value = maxValue - (i * stepValue);
          const y = padding + (i * chartAreaHeight / yAxisSteps);
          return (
            <text
              key={i}
              x={padding - 5}
              y={y + 4}
              fill="#A0A0A0"
              fontSize="10"
              textAnchor="end"
              fontFamily="Inter"
            >
              {Math.round(value)}
            </text>
          );
        })}

        {/* Area under curve */}
        <path d={areaPath} fill="url(#lineGradient)" />

        {/* Line */}
        <path
          d={linePath}
          fill="none"
          stroke="#06B6D4"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {points.map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r="4" fill="#06B6D4" />
        ))}

        {/* X-axis labels */}
        {labels.map((label, index) => {
          if (index % Math.ceil(labels.length / 4) === 0 || index === labels.length - 1) {
            const x = padding + (index / (labels.length - 1)) * chartAreaWidth;
            return (
              <text
                key={index}
                x={x}
                y={padding + chartAreaHeight + 20}
                fill="#A0A0A0"
                fontSize="10"
                textAnchor="middle"
                fontFamily="Inter"
              >
                {label}
              </text>
            );
          }
          return null;
        })}
      </svg>
    );
  };

  // Mock data for Top Network Expanders
  const topExpanders = [
    {
      name: 'Innovate Inc.',
      description: 'Global Tech Partner',
      connections: '+128',
    },
    {
      name: 'Quantum Solutions',
      description: 'Fintech Innovator',
      connections: '+94',
    },
    {
      name: 'Apex Logistics',
      description: 'Supply Chain Leader',
      connections: '+76',
    },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#06B6D4]/20 px-8 py-4 bg-gradient-to-r from-[#0F1B2E]/80 to-[#0A0F1F]/80 backdrop-blur-sm">
        <div className="flex flex-col gap-1">
          <h1 className="text-[#06B6D4] text-3xl font-bold tracking-tight" style={{ width: '100%', minWidth: '0' }}>
            Trust Analytics & ROI Dashboard
          </h1>
          <p className="text-text-secondary text-base font-normal leading-normal" style={{ width: '100%', minWidth: '0' }}>
            Visualize network growth and measure the value of trusted connections.
          </p>
        </div>
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 rounded-lg border border-border-dark bg-card-dark px-4 py-2 text-sm font-medium text-text-primary hover:bg-[#06B6D4]/10 hover:border-[#06B6D4]/50 transition-colors"
          >
            <span className="material-symbols-outlined text-xl">calendar_today</span>
            <span style={{ width: '100%', minWidth: '0' }}>{selectedPeriod}</span>
            <span
              className="material-symbols-outlined text-xl transition-transform duration-200"
              style={{
                transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              expand_more
            </span>
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 z-50 w-48 bg-card-dark border border-border-dark rounded-lg shadow-xl overflow-hidden">
              <ul className="py-1 max-h-60 overflow-auto">
                {timePeriods.map((period) => (
                  <li key={period}>
                    <button
                      type="button"
                      onClick={() => handleSelectPeriod(period)}
                      className={`w-full text-left px-4 py-2.5 text-sm transition-colors duration-200 ${
                        selectedPeriod === period
                          ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                          : 'text-text-primary hover:bg-[#06B6D4]/10'
                      }`}
                      style={{ width: '100%', minWidth: '0' }}
                    >
                      {period}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="w-full mx-auto" style={{ maxWidth: '1280px' }}>
          {/* KPI Stats Cards */}
          <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {kpiData.map((kpi, index) => (
              <Card key={index} className="flex flex-col gap-2 p-6 border-[#06B6D4]/10 hover:border-[#06B6D4]/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                <p className="text-text-secondary text-sm font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                  {kpi.label}
                </p>
                <p className="text-text-primary text-4xl font-bold tracking-tight">{kpi.value}</p>
                <div className="flex items-center gap-1">
                  <span className={`material-symbols-outlined ${kpi.trendColor} text-lg`}>
                    {kpi.trendIcon}
                  </span>
                  <p className={`${kpi.trendColor} text-sm font-medium leading-normal`} style={{ width: '100%', minWidth: '0' }}>
                    {kpi.trend}
                  </p>
                </div>
              </Card>
            ))}
          </section>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Left Column: Value Visualization (3 columns) */}
            <div className="lg:col-span-3 flex flex-col gap-8">
              <Card className="flex flex-col">
                <div className="p-6">
                  <h2 className="text-text-primary text-lg font-bold" style={{ width: '100%', minWidth: '0' }}>
                    Value Visualization
                  </h2>
                  <p className="text-sm text-text-secondary mt-1" style={{ width: '100%', minWidth: '0' }}>
                    Cost savings breakdown over the selected period.
                  </p>
                </div>
                <div className="px-6 pb-6">
                  <div key={`bar-chart-${selectedPeriod}`} className="relative h-80 w-full bg-card-dark rounded-lg border border-border-dark flex items-center justify-center">
                    {renderBarChart()}
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column: Network Growth & Top Expanders (2 columns) */}
            <div className="lg:col-span-2 flex flex-col gap-8">
              {/* Network Growth Analytics */}
              <Card className="flex flex-col p-6">
                <h2 className="text-text-primary text-lg font-bold mb-1" style={{ width: '100%', minWidth: '0' }}>
                  Network Growth Analytics
                </h2>
                <p className="text-sm text-text-secondary mb-4" style={{ width: '100%', minWidth: '0' }}>
                  {selectedPeriod === 'Last 7 Days' ? '7-day' : selectedPeriod === 'Last 30 Days' ? '30-day' : selectedPeriod === 'Last 3 Months' ? '3-month' : selectedPeriod === 'Last 6 Months' ? '6-month' : selectedPeriod === 'Last Year' ? '12-month' : 'selected period'} growth trajectory of new partner connections.
                </p>
                <div key={`line-chart-${selectedPeriod}`} className="relative aspect-video w-full bg-card-dark rounded-lg border border-border-dark flex items-center justify-center">
                  {renderLineChart()}
                </div>
              </Card>

              {/* Top Network Expanders */}
              <Card className="flex flex-col p-6">
                <h2 className="text-text-primary text-lg font-bold mb-4" style={{ width: '100%', minWidth: '0' }}>
                  Top Network Expanders
                </h2>
                <div className="flex flex-col gap-4">
                  {topExpanders.map((expander, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 flex-shrink-0 bg-[#06B6D4]/20 flex items-center justify-center border border-[#06B6D4]/30">
                        <span className="material-symbols-outlined text-[#06B6D4] text-base">business</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                          {expander.name}
                        </p>
                        <p className="text-sm text-text-secondary" style={{ width: '100%', minWidth: '0' }}>
                          {expander.description}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-text-primary">{expander.connections}</p>
                        <p className="text-sm text-[#06B6D4]">Connections</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
