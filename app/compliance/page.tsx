'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/shared/Card';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';
import CountUp from '@/components/shared/CountUp';
import { CustomSelect } from '@/components/compliance/CustomSelect';

interface Activity {
  id: string;
  type: 'add' | 'approve' | 'flag' | 'assign';
  message: string;
  appId?: string;
  timestamp: string;
  user?: string;
}

const mockActivities: Activity[] = [
  {
    id: '1',
    type: 'add',
    message: 'New application submitted by API Source.',
    appId: '#APP-82345',
    timestamp: '2 minutes ago',
  },
  {
    id: '2',
    type: 'approve',
    message: 'approved application',
    appId: '#APP-82341',
    timestamp: '15 minutes ago',
    user: 'Jane Doe',
  },
  {
    id: '3',
    type: 'flag',
    message: 'System flagged application for high risk.',
    appId: '#APP-82344',
    timestamp: '32 minutes ago',
  },
  {
    id: '4',
    type: 'assign',
    message: 'was assigned to application',
    appId: '#APP-82344',
    timestamp: '35 minutes ago',
    user: 'John Smith',
  },
];

const getActivityIcon = (type: Activity['type']) => {
  const icons = {
    add: 'add',
    approve: 'check_circle',
    flag: 'flag',
    assign: 'person_add',
  };
  return icons[type];
};

const getActivityColor = (type: Activity['type']) => {
  const colors = {
    add: 'bg-primary/20 text-primary',
    approve: 'bg-primary/20 text-primary',
    flag: 'bg-red-500/20 text-red-500',
    assign: 'bg-primary/20 text-primary',
  };
  return colors[type];
};

type RegionPoint = {
  id: string;
  name: string;
  value: number;
  percent: number;
  coordinates: [number, number]; // [经度, 纬度]
};

const applicantRegions: RegionPoint[] = [
  { id: 'hk', name: 'Hong Kong', value: 380, percent: 27, coordinates: [114.1694, 22.3193] },
  { id: 'sg', name: 'Singapore', value: 285, percent: 20, coordinates: [103.8198, 1.3521] },
  { id: 'jp', name: 'Japan', value: 198, percent: 14, coordinates: [138.2529, 36.2048] },
  { id: 'au', name: 'Australia', value: 156, percent: 11, coordinates: [133.7751, -25.2744] },
  { id: 'uk', name: 'United Kingdom', value: 128, percent: 9, coordinates: [-3.435973, 55.378051] },
  { id: 'ca', name: 'Canada', value: 99, percent: 7, coordinates: [-106.3468, 56.1304] },
  { id: 'us', name: 'United States', value: 85, percent: 6, coordinates: [-95.7129, 37.0902] },
  { id: 'kr', name: 'South Korea', value: 28, percent: 2, coordinates: [127.7669, 35.9078] },
  { id: 'de', name: 'Germany', value: 12, percent: 1, coordinates: [10.4515, 51.1657] },
  { id: 'fr', name: 'France', value: 5, percent: 0, coordinates: [2.2137, 46.2276] },
  { id: 'ch', name: 'Switzerland', value: 2, percent: 0, coordinates: [8.2275, 46.8182] },
];

const MotionCircle = motion.circle;

function ApplicantWorldMapMock() {
  const maxValue = Math.max(...applicantRegions.map((r) => r.value));

  return (
    <div className="relative flex-1 min-h-[260px] rounded-lg bg-gradient-to-br from-background-dark via-card-dark/50 to-background-dark border border-border-dark overflow-hidden">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          scale: 140,
          center: [10, 20],
        }}
        width={800}
        height={400}
        className="w-full h-full"
      >
        <Geographies geography="https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json">
          {({ geographies }: { geographies: any[] }) =>
            geographies.map((geo: any) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill="#1f2937"
                stroke="#374151"
                strokeWidth={0.5}
                style={{
                  default: { outline: 'none' },
                  hover: { fill: '#374151', outline: 'none' },
                  pressed: { outline: 'none' },
                }}
              />
            ))
          }
        </Geographies>

        {/* 标记热点 */}
        {applicantRegions.map((region) => {
          const size = 4 + (region.value / maxValue) * 8;
          
          // 根据数值范围确定颜色（数量越多颜色越亮，使用主题色系）
          let color, glowColor, strokeColor;
          if (region.value >= 100) {
            // 100+ : 最亮的primary色（荧光绿）
            color = '#00FF85'; // primary
            glowColor = 'rgba(0, 255, 133, 0.9)';
            strokeColor = '#00FF85'; // primary
          } else if (region.value >= 10) {
            // 10-100 : 中等亮度的primary色
            color = '#00CC6A'; // 稍暗的primary色
            glowColor = 'rgba(0, 204, 106, 0.8)';
            strokeColor = '#00FF85'; // primary
          } else {
            // 0-10 : 较暗的primary色或灰色
            color = '#475569'; // slate-600，与主题灰色系一致
            glowColor = 'rgba(71, 85, 105, 0.6)';
            strokeColor = '#64748b'; // slate-500
          }
          
          const isBreathing = true; // 所有圆点都有呼吸效果
          
          return (
            <Marker key={region.id} coordinates={region.coordinates}>
              <g className="group cursor-pointer">
                {/* 发光效果 */}
                {isBreathing ? (
                  <MotionCircle
                    r={size + 4}
                    fill={color}
                    fillOpacity={0.2}
                    style={{
                      filter: `drop-shadow(0 0 4px ${glowColor})`,
                    }}
                    animate={{ 
                      r: [size + 4, size + 8, size + 4], 
                      opacity: [0.25, 0.1, 0.25],
                    }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                ) : (
                  <circle
                    r={size + 4}
                    fill={color}
                    fillOpacity={0.2}
                    className="group-hover:fill-opacity-40 transition-all"
                    style={{
                      filter: `drop-shadow(0 0 4px ${glowColor})`,
                    }}
                  />
                )}
                {/* 主圆点 */}
                {isBreathing ? (
                  <MotionCircle
                    r={size}
                    fill={color}
                    stroke={strokeColor}
                    strokeWidth={1}
                    style={{
                      filter: `drop-shadow(0 0 6px ${glowColor})`,
                      transformOrigin: 'center',
                    }}
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    whileHover={{
                      scale: 1.12,
                      filter: `drop-shadow(0 0 10px ${glowColor})`,
                    }}
                  />
                ) : (
                  <circle
                    r={size}
                    fill={color}
                    stroke={strokeColor}
                    strokeWidth={1}
                    className="transition-all"
                    style={{
                      filter: `drop-shadow(0 0 6px ${glowColor})`,
                    }}
                  />
                )}
                {/* Tooltip（需要用foreignObject包裹HTML） */}
                <foreignObject
                  x={-60}
                  y={-size - 25}
                  width={120}
                  height={30}
                  className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <div className="flex items-center justify-center">
                    <div className="rounded-md bg-black/90 px-2 py-1 text-[10px] text-white whitespace-nowrap">
                      {region.name} · {region.value} ({region.percent}%)
                    </div>
                  </div>
                </foreignObject>
              </g>
            </Marker>
          );
        })}
      </ComposableMap>

      {/* 左下角小统计 */}
      <div className="absolute left-3 bottom-3 z-10 space-y-1 text-[11px] text-text-secondary bg-background-dark/70 border border-border-dark rounded-md px-2 py-1.5 backdrop-blur">
        <p className="text-text-primary font-medium">Global Applicants</p>
        <p>Total: 1,420</p>
        <p>Top Regions: HK, SG, JP, AU</p>
      </div>
    </div>
  );
}

// Risk Distribution 交互式饼图组件
function RiskDistributionChart() {
  const [hoveredRisk, setHoveredRisk] = React.useState<string | null>(null);
  const [hiddenRisks, setHiddenRisks] = React.useState<Set<string>>(new Set());

  const riskData = [
    { id: 'low', label: 'Low Risk', value: 923, percent: 65, color: 'text-green-500', bgColor: 'bg-green-500' },
    { id: 'medium', label: 'Medium Risk', value: 355, percent: 25, color: 'text-amber-500', bgColor: 'bg-amber-500' },
    { id: 'high', label: 'High Risk', value: 142, percent: 10, color: 'text-red-500', bgColor: 'bg-red-500' },
  ];

  const visibleData = riskData.filter(r => !hiddenRisks.has(r.id));
  const totalVisible = visibleData.reduce((sum, r) => sum + r.value, 0);

  // 计算每个扇区的起始和结束角度
  let currentOffset = 0;
  const segments = visibleData.map((risk) => {
    const dashArray = risk.percent;
    const segment = {
      ...risk,
      dashArray,
      dashOffset: -currentOffset,
    };
    currentOffset += dashArray;
    return segment;
  });

  const toggleRisk = (riskId: string) => {
    setHiddenRisks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(riskId)) {
        newSet.delete(riskId);
      } else {
        newSet.add(riskId);
      }
      return newSet;
    });
  };

  const displayValue = hoveredRisk 
    ? riskData.find(r => r.id === hoveredRisk)?.value || totalVisible
    : totalVisible;
  
  const displayLabel = hoveredRisk
    ? riskData.find(r => r.id === hoveredRisk)?.label || 'Total Apps'
    : 'Total Apps';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center flex-1 my-4">
        <svg 
          className="w-48 h-48 md:w-52 md:h-52 -rotate-90 focus:outline-none focus-visible:outline-none" 
          viewBox="0 0 36 36"
          style={{ 
            outline: 'none',
            border: 'none',
            boxShadow: 'none',
            overflow: 'visible',
          }}
          tabIndex={-1}
        >
          {segments.map((segment) => (
            <g key={segment.id} style={{ outline: 'none' }}>
              {/* 发光效果层 */}
              <path
                className={`stroke-current ${segment.color} transition-opacity duration-300 ${
                  hoveredRisk === segment.id ? 'opacity-30' : 'opacity-0'
                }`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                strokeDasharray={`${segment.dashArray}, 100`}
                strokeDashoffset={segment.dashOffset}
                strokeWidth="6"
                pointerEvents="none"
                style={{
                  filter: hoveredRisk === segment.id ? 'blur(4px)' : 'none',
                  outline: 'none',
                }}
              />
              {/* 主扇区 */}
              <path
                className={`stroke-current ${segment.color} cursor-pointer`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                strokeDasharray={`${segment.dashArray}, 100`}
                strokeDashoffset={segment.dashOffset}
                strokeWidth={hoveredRisk === segment.id ? "4" : "3"}
                onMouseEnter={() => setHoveredRisk(segment.id)}
                onMouseLeave={() => setHoveredRisk(null)}
                onClick={() => toggleRisk(segment.id)}
                style={{
                  filter: hoveredRisk === segment.id 
                    ? 'drop-shadow(0 0 4px currentColor)' 
                    : 'none',
                  transition: 'stroke-width 0.3s ease, filter 0.3s ease',
                  outline: 'none',
                }}
                tabIndex={-1}
              />
            </g>
          ))}
          
          {/* 中心数字 - 使用 SVG text */}
          <g className="rotate-90" style={{ transformOrigin: 'center' }}>
            <text
              x="18"
              y="16"
              textAnchor="middle"
              className="fill-text-primary font-bold"
              style={{ fontSize: '6px', pointerEvents: 'none' }}
            >
              {displayValue.toLocaleString()}
            </text>
            <text
              x="18"
              y="20"
              textAnchor="middle"
              className="fill-text-secondary"
              style={{ fontSize: '2px', pointerEvents: 'none' }}
            >
              {displayLabel}
            </text>
          </g>
        </svg>
      </div>

      {/* 交互式图例 */}
      <div className="space-y-2">
        {riskData.map((risk) => {
          const isHidden = hiddenRisks.has(risk.id);
          const isHovered = hoveredRisk === risk.id;
          
          return (
            <div
              key={risk.id}
              className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-200 focus:outline-none focus-visible:outline-none ${
                isHovered ? 'bg-primary/10' : 'hover:bg-primary/5'
              } ${isHidden ? 'opacity-40' : 'opacity-100'}`}
              onMouseEnter={() => setHoveredRisk(risk.id)}
              onMouseLeave={() => setHoveredRisk(null)}
              onClick={() => toggleRisk(risk.id)}
              style={{ outline: 'none' }}
            >
              <div className="flex items-center gap-3">
                <div className={`size-3 rounded-full ${risk.bgColor} transition-all duration-200 ${
                  isHovered ? 'scale-125 shadow-lg shadow-current' : ''
                }`} />
                <div>
                  <p className={`text-sm font-medium transition-colors ${
                    isHovered ? 'text-text-primary' : 'text-text-secondary'
                  }`}>
                    {risk.label}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {risk.value.toLocaleString()} applications
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-lg font-bold transition-colors ${
                  isHovered ? risk.color : 'text-text-secondary'
                }`}>
                  {risk.percent}%
                </span>
                {isHidden && (
                  <span className="material-symbols-outlined text-text-secondary text-base">
                    visibility_off
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 提示文字 */}
      <p className="text-[10px] text-text-secondary text-center mt-2 opacity-60">
        Click legend items to toggle visibility • Hover for details
      </p>
    </div>
  );
}

export default function ComplianceDashboardPage() {
  const [selectedTimePeriod, setSelectedTimePeriod] = useState('last-7-days');

  const timePeriodOptions = [
    { value: 'last-7-days', label: 'Last 7 days' },
    { value: 'last-30-days', label: 'Last 30 days' },
    { value: 'this-quarter', label: 'This quarter' },
  ];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">
          Dashboard Overview
        </h2>
        <div className="flex items-center gap-3">
          <label className="flex flex-col !h-10 max-w-[280px] flex-shrink-0">
            <div className="flex items-stretch rounded-lg h-full focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none">
              <div className="text-text-secondary flex items-center justify-center pl-3 pr-3 bg-card-dark rounded-l-lg min-w-[44px] flex-shrink-0">
                <span className="material-symbols-outlined text-text-secondary text-xl">
                  search
                </span>
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-text-primary focus:outline-0 border-none bg-card-dark h-full placeholder:text-text-secondary p-2 text-sm font-normal leading-normal"
                placeholder="Search applications, reports, users..."
                type="search"
              />
            </div>
          </label>
          <button className="relative flex cursor-pointer items-center justify-center rounded-lg h-10 w-10 min-w-[40px] min-h-[40px] bg-card-dark text-text-secondary hover:text-text-primary transition-colors duration-200 flex-shrink-0">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-primary text-black text-[10px] font-semibold leading-none">
              3
            </span>
          </button>
        </div>
      </header>

      <div className="p-8 space-y-6">
        {/* Top: Compact KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Submitted */}
          <Card className="px-4 py-3 bg-card-dark border border-border-dark flex flex-col gap-1">
            <p className="text-xs text-text-secondary">Submitted</p>
            <div className="flex items-baseline justify-between gap-2">
              <CountUp 
                to={1420} 
                separator="," 
                duration={1.5}
                className="text-2xl font-semibold text-text-primary"
              />
              <span className="flex flex-col items-end gap-0.5">
                <span className="flex items-center gap-1 text-xs text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_upward
                  </span>
                  +5.2%
                </span>
                <span className="text-[10px] text-emerald-400">vs last week</span>
              </span>
            </div>
          </Card>

          {/* In Review */}
          <Card className="px-4 py-3 bg-card-dark border border-border-dark flex flex-col gap-1">
            <p className="text-xs text-text-secondary">In Review</p>
            <div className="flex items-baseline justify-between gap-2">
              <CountUp 
                to={315} 
                duration={1.5}
                delay={0.1}
                className="text-2xl font-semibold text-text-primary"
              />
              <span className="flex flex-col items-end gap-0.5">
                <span className="flex items-center gap-1 text-xs text-red-400">
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_downward
                  </span>
                  -1.8%
                </span>
                <span className="text-[10px] text-red-400">vs last week</span>
              </span>
              </div>
            </Card>

          {/* Approved */}
          <Card className="px-4 py-3 bg-card-dark border border-border-dark flex flex-col gap-1">
            <p className="text-xs text-text-secondary">Approved</p>
            <div className="flex items-baseline justify-between gap-2">
              <CountUp 
                to={980} 
                duration={1.5}
                delay={0.2}
                className="text-2xl font-semibold text-text-primary"
              />
              <span className="flex flex-col items-end gap-0.5">
                <span className="flex items-center gap-1 text-xs text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_upward
                  </span>
                  +3.1%
                </span>
                <span className="text-[10px] text-emerald-400">vs last week</span>
              </span>
              </div>
            </Card>

          {/* Rejected */}
          <Card className="px-4 py-3 bg-card-dark border border-border-dark flex flex-col gap-1">
            <p className="text-xs text-text-secondary">Rejected</p>
            <div className="flex items-baseline justify-between gap-2">
              <CountUp 
                to={125} 
                duration={1.5}
                delay={0.3}
                className="text-2xl font-semibold text-text-primary"
              />
              <span className="flex flex-col items-end gap-0.5">
                <span className="flex items-center gap-1 text-xs text-emerald-400">
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_upward
                  </span>
                  +0.5%
                </span>
                <span className="text-[10px] text-emerald-400">vs last week</span>
              </span>
              </div>
            </Card>
          </div>

        {/* Middle: World Map + Overview Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* World Map Card */}
          <Card className="lg:col-span-2 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-text-primary text-lg font-bold leading-tight">
                  Applicant Jurisdictions (World Map)
                </h3>
                <p className="text-xs text-text-secondary mt-1">
                  Visualize where applications are coming from, by jurisdiction.
                </p>
              </div>
              <CustomSelect
                options={timePeriodOptions}
                value={selectedTimePeriod}
                onChange={(value) => setSelectedTimePeriod(value)}
                className="w-auto min-w-[140px]"
              />
            </div>

            {/* 世界地图可视化 */}
            <ApplicantWorldMapMock />

            {/* 图例 */}
            <div className="mt-3 flex items-center gap-4 text-[11px] text-text-secondary">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#475569' }} /> 0–10
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#00CC6A' }} /> 10–100
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#00FF85' }} /> 100+
              </span>
            </div>
          </Card>

          {/* Right column: Key metrics + Risk Distribution */}
          <div className="flex flex-col gap-6">
            {/* 合并效率指标卡片 */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold leading-tight mb-4">
                Key Efficiency Metrics
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Avg. Processing Time */}
                <div className="flex flex-col min-w-0 h-full">
                  <p className="text-text-secondary text-xs font-medium mb-1 min-h-[2.5rem] leading-tight">
                    Avg. Processing Time
                  </p>
                  <p className="text-text-primary text-2xl font-bold leading-tight mb-1 whitespace-nowrap">
                    <CountUp 
                      to={3.5} 
                      from={0}
                      duration={1.5}
                      delay={0.4}
                      className="text-2xl font-bold"
                    /> <span className="text-base font-medium">hours</span>
                  </p>
                  <div className="flex flex-col items-start gap-0.5">
                    <div className="flex gap-1.5 items-center">
                      <span
                        className="material-symbols-outlined text-primary flex-shrink-0"
                        style={{ fontSize: '16px', lineHeight: '1' }}
                      >
                        arrow_upward
                      </span>
                      <span className="text-primary text-xs font-medium leading-normal">+1.2%</span>
                    </div>
                    <span className="text-primary text-xs font-medium leading-normal">vs last week</span>
                  </div>
                </div>

                {/* Auto-Approval Rate */}
                <div className="flex flex-col min-w-0 h-full">
                  <p className="text-text-secondary text-xs font-medium mb-1 min-h-[2.5rem] leading-tight">
                    Auto-Approval Rate
                  </p>
                  <p className="text-text-primary text-2xl font-bold leading-tight mb-1 whitespace-nowrap">
                    <CountUp 
                      to={82} 
                      from={0}
                      duration={1.5}
                      delay={0.5}
                      className="text-2xl font-bold"
                    />%
                  </p>
                  <div className="flex flex-col items-start gap-0.5">
                    <div className="flex gap-1.5 items-center">
                      <span
                        className="material-symbols-outlined text-primary flex-shrink-0"
                        style={{ fontSize: '16px', lineHeight: '1' }}
                      >
                        arrow_upward
                      </span>
                      <span className="text-primary text-xs font-medium leading-normal">+0.8%</span>
                    </div>
                    <span className="text-primary text-xs font-medium leading-normal">vs last week</span>
                  </div>
                </div>

                {/* SLA Compliance */}
                <div className="flex flex-col min-w-0 h-full">
                  <p className="text-text-secondary text-xs font-medium mb-1 min-h-[2.5rem] leading-tight">
                    SLA Compliance
                  </p>
                  <p className="text-text-primary text-2xl font-bold leading-tight mb-1 whitespace-nowrap">
                    <CountUp 
                      to={99.7} 
                      from={0}
                      duration={1.5}
                      delay={0.6}
                      className="text-2xl font-bold"
                    />%
                  </p>
                  <div className="flex flex-col items-start gap-0.5">
                    <div className="flex gap-1.5 items-center">
                      <span
                        className="material-symbols-outlined text-red-500 flex-shrink-0"
                        style={{ fontSize: '16px', lineHeight: '1' }}
                      >
                        arrow_downward
                      </span>
                      <span className="text-red-500 text-xs font-medium leading-normal">-0.1%</span>
                    </div>
                    <span className="text-red-500 text-xs font-medium leading-normal">vs last week</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Risk Distribution - 增强交互版本 */}
            <Card className="p-6">
              <h3 className="text-text-primary text-lg font-bold leading-tight mb-4">
                Risk Distribution
              </h3>
              <RiskDistributionChart />
            </Card>
          </div>
        </div>

        {/* Bottom: Team Workload + Recent Activity 并排 */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Team Workload */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-text-primary text-lg font-bold leading-tight">
                Team Workload
              </h3>
            </div>
            
            {/* 权限说明文字 */}
            <div className="mb-4 p-2 rounded-md bg-primary/5 border border-primary/20">
              <p className="text-[10px] text-text-secondary leading-relaxed">
                <span className="font-medium text-text-primary">Note:</span> Only{' '}
                <span className="font-medium text-primary">Head of Compliance</span> and{' '}
                <span className="font-medium text-primary">Admin</span> can view all teams. 
                Other roles see only their own team and managed groups.
              </p>
            </div>

            <p className="text-text-primary text-4xl font-bold leading-tight truncate mb-4">
              48 <span className="text-2xl font-medium">Active</span>
            </p>
            <div className="relative px-2 sm:px-3 pt-4 min-h-[140px]">
              {/* 柱子容器 - 底部对齐，响应式布局 */}
              <div className="flex items-end justify-center gap-2 sm:gap-3 md:gap-4" style={{ height: '100px' }}>
                {/* KYB Team - 25% (12人) */}
                <div className="flex justify-center flex-1 min-w-0">
                  <div className="bg-primary/75 rounded-t-sm relative flex items-center justify-center w-full max-w-[60px] sm:max-w-[70px] md:max-w-[80px]" style={{ height: '80px', minWidth: '40px' }}>
                    <span className="text-text-primary text-xs sm:text-sm font-bold">12</span>
                  </div>
                </div>
                
                {/* KYC Team - 30% (14人) - 最高 */}
                <div className="flex justify-center flex-1 min-w-0">
                  <div className="bg-primary rounded-t-sm relative flex items-center justify-center w-full max-w-[60px] sm:max-w-[70px] md:max-w-[80px]" style={{ height: '96px', minWidth: '40px' }}>
                    <span className="text-text-primary text-xs sm:text-sm font-bold">14</span>
                  </div>
                </div>
                
                {/* Internal Compliance Team - 20% (10人) */}
                <div className="flex justify-center flex-1 min-w-0">
                  <div className="bg-primary/60 rounded-t-sm relative flex items-center justify-center w-full max-w-[60px] sm:max-w-[70px] md:max-w-[80px]" style={{ height: '64px', minWidth: '40px' }}>
                    <span className="text-text-primary text-xs sm:text-sm font-bold">10</span>
                  </div>
                </div>
                
                {/* External Onboarding Team - 15% (7人) */}
                <div className="flex justify-center flex-1 min-w-0">
                  <div className="bg-primary/40 rounded-t-sm relative flex items-center justify-center w-full max-w-[60px] sm:max-w-[70px] md:max-w-[80px]" style={{ height: '48px', minWidth: '40px' }}>
                    <span className="text-text-primary text-xs sm:text-sm font-bold">7</span>
                  </div>
                </div>
                
                {/* Legal Team - 10% (5人) */}
                <div className="flex justify-center flex-1 min-w-0">
                  <div className="bg-primary/20 rounded-t-sm relative flex items-center justify-center w-full max-w-[60px] sm:max-w-[70px] md:max-w-[80px]" style={{ height: '32px', minWidth: '40px' }}>
                    <span className="text-text-primary text-xs sm:text-sm font-bold">5</span>
                  </div>
                </div>
              </div>
              
              {/* 团队名称容器 - 顶部对齐，在柱子下方，响应式布局 */}
              <div className="flex items-start justify-center gap-2 sm:gap-3 md:gap-4 mt-2">
                <p className="text-text-secondary text-[10px] sm:text-[11px] font-bold leading-tight tracking-[0.015em] text-center break-words flex-1 min-w-0">
                  KYB Team
                </p>
                <p className="text-text-secondary text-[10px] sm:text-[11px] font-bold leading-tight tracking-[0.015em] text-center break-words flex-1 min-w-0">
                  KYC Team
                </p>
                <p className="text-text-secondary text-[10px] sm:text-[11px] font-bold leading-tight tracking-[0.015em] text-center break-words flex-1 min-w-0">
                  Internal Compliance
                </p>
                <p className="text-text-secondary text-[10px] sm:text-[11px] font-bold leading-tight tracking-[0.015em] text-center break-words flex-1 min-w-0">
                  External Onboarding
                </p>
                <p className="text-text-secondary text-[10px] sm:text-[11px] font-bold leading-tight tracking-[0.015em] text-center break-words flex-1 min-w-0">
                  Legal Team
                </p>
              </div>
            </div>
            </Card>

        {/* Recent Activity */}
          <Card className="xl:col-span-2">
          <div className="flex items-center justify-between p-6 border-b border-border-dark">
              <h3 className="text-text-primary text-lg font-bold leading-tight">
                Recent Activity
              </h3>
            <a className="text-sm font-medium text-primary hover:underline" href="#">
              View All
            </a>
          </div>
          <div className="flex flex-col">
            {mockActivities.map((activity, index) => (
              <div
                key={activity.id}
                  className={
                    index > 0
                      ? 'flex items-center gap-4 px-6 py-4 border-t border-border-dark'
                      : 'flex items-center gap-4 px-6 py-4'
                  }
              >
                <div
                    className={`flex items-center justify-center size-10 rounded-full ${getActivityColor(
                      activity.type,
                    )}`}
                >
                    <span className="material-symbols-outlined">
                      {getActivityIcon(activity.type)}
                    </span>
                </div>
                <div className="flex-1">
                  <p className="text-text-primary text-sm">
                    {activity.user && (
                      <>
                        <span className="font-semibold">{activity.user}</span>{' '}
                      </>
                    )}
                    {activity.message}{' '}
                    {activity.appId && (
                      <span
                        className={`font-semibold ${
                          activity.type === 'flag' ? 'text-red-500' : 'text-primary'
                        }`}
                      >
                        {activity.appId}
                      </span>
                    )}
                    {activity.appId && '.'}
                  </p>
                  <p className="text-text-secondary text-xs">{activity.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        </div>
      </div>
    </>
  );
}