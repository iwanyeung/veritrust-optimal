'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable, Column } from '@/components/compliance/DataTable';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';
import { DatabaseModuleCard, DatabaseModule } from '@/components/compliance/DatabaseModuleCard';
import { SanctionsTicker, SanctionsUpdate } from '@/components/compliance/SanctionsTicker';
import { PEPTicker, PEPUpdate } from '@/components/compliance/PEPTicker';
import { AdverseMediaTicker, AdverseMediaUpdate } from '@/components/compliance/AdverseMediaTicker';
import { CriminalRecordsTicker, CriminalRecordUpdate } from '@/components/compliance/CriminalRecordsTicker';
import { RegulatoryRulesTicker, RegulatoryRuleUpdate } from '@/components/compliance/RegulatoryRulesTicker';
import { RegulatoryChangeCard, RegulatoryChange } from '@/components/compliance/RegulatoryChangeCard';
import { AllAlertsModal } from '@/components/compliance/AllAlertsModal';
import { AIAnalysisModal } from '@/components/compliance/AIAnalysisModal';
import { RiskSettingsPanel, RiskLevel, ScreeningScope } from '@/components/compliance/RiskSettingsPanel';
import { QueryBuilder, QueryCondition } from '@/components/compliance/QueryBuilder';
import { ReportGenerator } from '@/components/compliance/ReportGenerator';
import { CustomSelect, SelectOption } from '@/components/compliance/CustomSelect';
import { buildQueryFilter, formatQueryDescription } from '@/lib/compliance/queryUtils';
import { clsx } from 'clsx';

interface DatabaseRecord {
  id: string;
  entityName: string;
  entityType: 'company' | 'individual';
  jurisdiction: string;
  status: 'active' | 'sanctioned' | 'pep' | 'cleared' | 'criminal';
  lastUpdated: string;
  riskScore: number;
  dataSource: string;
}

// Mock data
const mockRecords: DatabaseRecord[] = [
  {
    id: 'db1',
    entityName: 'Tech Corp Ltd',
    entityType: 'company',
    jurisdiction: 'Hong Kong',
    status: 'active',
    lastUpdated: '2024-11-30T10:00:00Z',
    riskScore: 15,
    dataSource: 'Company Registry',
  },
  {
    id: 'db2',
    entityName: 'John Smith',
    entityType: 'individual',
    jurisdiction: 'Hong Kong',
    status: 'cleared',
    lastUpdated: '2024-11-29T14:30:00Z',
    riskScore: 5,
    dataSource: 'KYC Database',
  },
  {
    id: 'db3',
    entityName: 'Finance Group Inc',
    entityType: 'company',
    jurisdiction: 'Singapore',
    status: 'sanctioned',
    lastUpdated: '2024-11-28T09:15:00Z',
    riskScore: 95,
    dataSource: 'Sanctions List',
  },
  {
    id: 'db4',
    entityName: 'Jane Doe',
    entityType: 'individual',
    jurisdiction: 'United Kingdom',
    status: 'pep',
    lastUpdated: '2024-11-27T16:20:00Z',
    riskScore: 75,
    dataSource: 'PEP Database',
  },
  {
    id: 'db5',
    entityName: 'Robert Johnson',
    entityType: 'individual',
    jurisdiction: 'United States',
    status: 'criminal',
    lastUpdated: '2024-11-26T11:00:00Z',
    riskScore: 85,
    dataSource: 'Criminal Records',
  },
];

const sanctionsUpdates: SanctionsUpdate[] = [
  {
    id: '1',
    source: 'OFAC',
    sourceColor: 'text-blue-400',
    message: 'SDN List Update: 5 individuals added.',
    isNew: true,
  },
  {
    id: '2',
    source: 'UN',
    sourceColor: 'text-yellow-400',
    message: 'ISIL & Al-Qaida Sanctions Committee amends 1 entry.',
  },
  {
    id: '3',
    source: 'EU',
    sourceColor: 'text-blue-500',
    message: 'Consolidated Financial Sanctions List updated.',
  },
  {
    id: '4',
    source: 'HMT',
    sourceColor: 'text-purple-400',
    message: 'UK Sanctions List: 2 entries amended.',
  },
];

const pepUpdates: PEPUpdate[] = [
  {
    id: '1',
    source: 'UK Parliament',
    sourceColor: 'text-blue-400',
    message: 'New MP elected: 3 individuals added to PEP list.',
    isNew: true,
  },
  {
    id: '2',
    source: 'EU Commission',
    sourceColor: 'text-purple-400',
    message: 'Commissioner appointment: 1 new PEP entry.',
  },
  {
    id: '3',
    source: 'US Congress',
    sourceColor: 'text-red-400',
    message: 'Senate update: 2 members status changed.',
  },
  {
    id: '4',
    source: 'HK Government',
    sourceColor: 'text-green-400',
    message: 'Legislative Council: 5 new members added.',
  },
];

const adverseMediaUpdates: AdverseMediaUpdate[] = [
  {
    id: '1',
    source: 'Reuters',
    sourceColor: 'text-orange-400',
    message: 'Financial fraud investigation in Singapore.',
    severity: 'high',
    isNew: true,
  },
  {
    id: '2',
    source: 'Bloomberg',
    sourceColor: 'text-blue-400',
    message: 'Regulatory action: 2 companies flagged for compliance issues.',
    severity: 'medium',
  },
  {
    id: '3',
    source: 'FT',
    sourceColor: 'text-purple-400',
    message: 'Money laundering case: 1 individual under investigation.',
    severity: 'high',
  },
  {
    id: '4',
    source: 'WSJ',
    sourceColor: 'text-yellow-400',
    message: 'Sanctions violation: 3 entities added to watchlist.',
    severity: 'high',
  },
];

const criminalRecordsUpdates: CriminalRecordUpdate[] = [
  {
    id: '1',
    source: 'FBI',
    sourceColor: 'text-red-500',
    message: 'New conviction: Financial fraud case in New York.',
    crimeType: 'Fraud',
    isNew: true,
  },
  {
    id: '2',
    source: 'Interpol',
    sourceColor: 'text-blue-500',
    message: 'Red Notice: 1 individual added for money laundering.',
    crimeType: 'Money Laundering',
  },
  {
    id: '3',
    source: 'UK NCA',
    sourceColor: 'text-purple-400',
    message: 'Criminal investigation: 2 suspects under review.',
    crimeType: 'Investigation',
  },
  {
    id: '4',
    source: 'Europol',
    sourceColor: 'text-green-400',
    message: 'Organized crime: 5 individuals flagged across EU.',
    crimeType: 'Organized Crime',
  },
];

const regulatoryRulesUpdates: RegulatoryRuleUpdate[] = [
  {
    id: '1',
    source: 'SEC',
    sourceColor: 'text-blue-500',
    message: 'New rule published: Enhanced disclosure requirements.',
    effectiveDate: '2025-01-15',
    isNew: true,
  },
  {
    id: '2',
    source: 'FCA',
    sourceColor: 'text-purple-400',
    message: 'Rule amendment: AML compliance standards updated.',
    effectiveDate: '2025-02-01',
  },
  {
    id: '3',
    source: 'ESMA',
    sourceColor: 'text-green-400',
    message: 'Guidance update: MiFID II reporting changes.',
    effectiveDate: '2025-01-20',
  },
  {
    id: '4',
    source: 'HKMA',
    sourceColor: 'text-yellow-400',
    message: 'New regulation: Virtual asset service provider rules.',
    effectiveDate: '2025-03-01',
  },
];

const initialRegulatoryChanges: RegulatoryChange[] = [
  {
    id: '1',
    title: 'New FINRA Rule 2210 Amendment',
    status: 'pending',
    impactLevel: 'critical',
    jurisdiction: 'United States',
    regulatoryBody: 'FINRA',
    aiAnalysis: {
      impact: 'High impact on marketing communications',
      recommendedActions: [
        'Review all marketing materials',
        'Update compliance procedures',
        'Train staff on new requirements',
      ],
    },
  },
  {
    id: '2',
    title: 'SEC Marketing Rule Update',
    status: 'acknowledged',
    impactLevel: 'high',
    jurisdiction: 'United States',
    regulatoryBody: 'SEC',
    acknowledgedAt: '2d ago',
    acknowledgedBy: 'John Smith',
  },
  {
    id: '3',
    title: 'EU MiFID II Reporting Requirements Change',
    status: 'pending',
    impactLevel: 'critical',
    jurisdiction: 'European Union',
    regulatoryBody: 'ESMA',
    aiAnalysis: {
      impact: 'Significant changes to transaction reporting obligations',
      recommendedActions: [
        'Update reporting systems',
        'Review transaction data mapping',
        'Coordinate with IT department',
      ],
    },
  },
  {
    id: '4',
    title: 'FCA Consumer Duty Implementation Deadline',
    status: 'pending',
    impactLevel: 'high',
    jurisdiction: 'United Kingdom',
    regulatoryBody: 'FCA',
    aiAnalysis: {
      impact: 'New consumer protection standards required',
      recommendedActions: [
        'Conduct customer outcome assessment',
        'Update product documentation',
        'Train customer-facing staff',
      ],
    },
  },
  {
    id: '5',
    title: 'HKMA Virtual Asset Service Provider Guidelines',
    status: 'pending',
    impactLevel: 'medium',
    jurisdiction: 'Hong Kong',
    regulatoryBody: 'HKMA',
    aiAnalysis: {
      impact: 'New licensing requirements for virtual asset services',
      recommendedActions: [
        'Assess current virtual asset exposure',
        'Review licensing requirements',
        'Update compliance framework',
      ],
    },
  },
  {
    id: '6',
    title: 'MAS Enhanced AML/CFT Requirements',
    status: 'pending',
    impactLevel: 'high',
    jurisdiction: 'Singapore',
    regulatoryBody: 'MAS',
    aiAnalysis: {
      impact: 'Stricter customer due diligence requirements',
      recommendedActions: [
        'Review KYC procedures',
        'Enhance transaction monitoring',
        'Update risk assessment framework',
      ],
    },
  },
  {
    id: '7',
    title: 'SEC Climate Disclosure Rules',
    status: 'acknowledged',
    impactLevel: 'medium',
    jurisdiction: 'United States',
    regulatoryBody: 'SEC',
    acknowledgedAt: '1d ago',
    acknowledgedBy: 'Sarah Johnson',
  },
  {
    id: '8',
    title: 'CFTC Swap Dealer Capital Requirements',
    status: 'pending',
    impactLevel: 'critical',
    jurisdiction: 'United States',
    regulatoryBody: 'CFTC',
    aiAnalysis: {
      impact: 'Increased capital requirements for swap dealers',
      recommendedActions: [
        'Calculate new capital requirements',
        'Review capital allocation strategy',
        'Update risk management policies',
      ],
    },
  },
  {
    id: '9',
    title: 'BaFin Digital Asset Custody Rules',
    status: 'pending',
    impactLevel: 'medium',
    jurisdiction: 'Germany',
    regulatoryBody: 'BaFin',
    aiAnalysis: {
      impact: 'New regulatory framework for digital asset custody',
      recommendedActions: [
        'Assess digital asset custody operations',
        'Review custody agreements',
        'Update compliance documentation',
      ],
    },
  },
  {
    id: '10',
    title: 'ASIC Market Integrity Rules Update',
    status: 'pending',
    impactLevel: 'low',
    jurisdiction: 'Australia',
    regulatoryBody: 'ASIC',
    aiAnalysis: {
      impact: 'Minor updates to market conduct requirements',
      recommendedActions: [
        'Review updated rules',
        'Update internal policies if needed',
      ],
    },
  },
];

const riskLevels: RiskLevel[] = [
  { id: '1', name: 'Low Risk', minScore: 0, maxScore: 30, color: 'bg-status-green' },
  { id: '2', name: 'Medium Risk', minScore: 31, maxScore: 60, color: 'bg-status-warning' },
  { id: '3', name: 'High Risk', minScore: 61, maxScore: 85, color: 'bg-status-orange' },
  { id: '4', name: 'Critical Risk', minScore: 86, maxScore: 100, color: 'bg-status-red' },
];

const screeningScope: ScreeningScope = {
  regions: ['United States', 'European Union', 'United Kingdom', 'Hong Kong', 'Singapore'],
  industries: ['Financial Services', 'Technology', 'Healthcare', 'Real Estate'],
  entityTypes: ['Individual', 'Company', 'Partnership'],
};

const statusMap: Record<DatabaseRecord['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  active: { label: 'Active', type: 'success' },
  sanctioned: { label: 'Sanctioned', type: 'error' },
  pep: { label: 'PEP', type: 'warning' },
  cleared: { label: 'Cleared', type: 'success' },
  criminal: { label: 'Criminal Record', type: 'error' },
};

interface SavedQuery {
  id: string;
  name: string;
  conditions: QueryCondition[];
  createdAt: string;
}

export default function DatabasePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DatabaseRecord['status'] | 'all'>('all');
  const [showQueryBuilderModal, setShowQueryBuilderModal] = useState(false);
  const [showReportGeneratorModal, setShowReportGeneratorModal] = useState(false);
  const [queryResults, setQueryResults] = useState<DatabaseRecord[]>(mockRecords);
  const [activeQueryConditions, setActiveQueryConditions] = useState<QueryCondition[] | null>(null);
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([]);
  const [queryHistory, setQueryHistory] = useState<QueryCondition[][]>([]);
  const [queryResultCount, setQueryResultCount] = useState<number | undefined>(undefined);
  const [regulatoryChanges, setRegulatoryChanges] = useState<RegulatoryChange[]>(initialRegulatoryChanges);
  const [showAllAlertsModal, setShowAllAlertsModal] = useState(false);
  const [showAIAnalysisModal, setShowAIAnalysisModal] = useState(false);

  const filteredRecords = useMemo(() => {
    let records = queryResults;

    // 应用高级查询条件（如果存在）
    if (activeQueryConditions && activeQueryConditions.length > 0) {
      const queryFilter = buildQueryFilter(activeQueryConditions);
      records = records.filter(queryFilter);
    }

    // 应用简单筛选
    return records.filter((record) => {
      const matchesSearch =
        searchQuery === '' ||
        record.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.jurisdiction.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.dataSource.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || record.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter, queryResults, activeQueryConditions]);

  const handleRowClick = (record: DatabaseRecord) => {
    router.push(`/compliance/database/${record.id}`);
  };

  const handleRunQuery = (conditions: QueryCondition[]) => {
    // 执行查询并计算结果数量
    const queryFilter = buildQueryFilter(conditions);
    const filtered = mockRecords.filter(queryFilter);
    setQueryResultCount(filtered.length);

    // 添加到查询历史
    setQueryHistory((prev) => [conditions, ...prev.slice(0, 9)]); // 保留最近10条
  };

  const handleApplyToMain = (conditions: QueryCondition[]) => {
    // 应用查询条件到主视图
    setActiveQueryConditions(conditions);
    setQueryBuilderModal(false);
    setQueryResultCount(undefined);
  };

  const handleSaveQuery = (name: string, conditions: QueryCondition[]) => {
    const newQuery: SavedQuery = {
      id: Date.now().toString(),
      name,
      conditions,
      createdAt: new Date().toISOString(),
    };
    setSavedQueries((prev) => [newQuery, ...prev]);
    // TODO: 保存到 localStorage 或 API
  };

  const [queryBuilderInitialConditions, setQueryBuilderInitialConditions] = useState<
    QueryCondition[] | undefined
  >(undefined);

  const handleLoadSavedQuery = (query: SavedQuery) => {
    setQueryBuilderInitialConditions(query.conditions);
    setShowQueryBuilderModal(true);
  };

  const handleClearQuery = () => {
    setActiveQueryConditions(null);
    setQueryResultCount(undefined);
  };

  const formatRelativeTime = (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${days === 1 ? 'day' : 'days'} ago`;
    }
  };

  const handleAcknowledgeChange = (changeId: string) => {
    setRegulatoryChanges((prevChanges) =>
      prevChanges.map((change) => {
        if (change.id === changeId && change.status === 'pending') {
          return {
            ...change,
            status: 'acknowledged' as const,
            acknowledgedAt: formatRelativeTime(new Date()),
            acknowledgedBy: 'Current User', // In production, this would be the actual user
          };
        }
        return change;
      })
    );
    // In production, this would call an API to persist the acknowledgement
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getRiskColor = (score: number) => {
    if (score >= 86) return 'text-red-500';
    if (score >= 61) return 'text-orange-500';
    if (score >= 31) return 'text-amber-500';
    return 'text-primary';
  };

  const columns: Column<DatabaseRecord>[] = [
    {
      key: 'entityName',
      label: 'Entity Name',
      render: (item) => (
        <button
          className="text-primary hover:underline font-medium"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/compliance/database/${item.id}`);
          }}
        >
          {item.entityName}
        </button>
      ),
    },
    {
      key: 'entityType',
      label: 'Type',
      render: (item) => (
        <span className="text-text-primary capitalize">{item.entityType}</span>
      ),
    },
    {
      key: 'jurisdiction',
      label: 'Jurisdiction',
      render: (item) => <span className="text-text-primary">{item.jurisdiction}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => {
        const status = statusMap[item.status];
        return <StatusBadge status={status.type} label={status.label} />;
      },
    },
    {
      key: 'riskScore',
      label: 'Risk Score',
      render: (item) => (
        <span className={`font-medium ${getRiskColor(item.riskScore)}`}>
          {item.riskScore}
        </span>
      ),
    },
    {
      key: 'dataSource',
      label: 'Data Source',
      render: (item) => <span className="text-text-secondary text-sm">{item.dataSource}</span>,
    },
    {
      key: 'lastUpdated',
      label: 'Last Updated',
      render: (item) => (
        <span className="text-text-secondary text-sm">{formatDate(item.lastUpdated)}</span>
      ),
    },
  ];

  const databaseModules: DatabaseModule[] = [
    {
      id: 'sanctions',
      name: 'Sanctions Lists',
      icon: 'block', // 更直观地表示制裁/禁止
      status: 'up-to-date',
      totalRecords: '850K',
      lastSync: '2 mins ago',
      customContent: (
        <SanctionsTicker
          updates={sanctionsUpdates}
          lastSync="2 mins ago"
          onItemClick={(update) => console.log('Clicked update:', update)}
        />
      ),
      onViewDetails: () => console.log('View Sanctions Details'),
      onManage: () => console.log('Manage Sanctions'),
    },
    {
      id: 'pep',
      name: 'PEP Database',
      icon: 'badge', // 更明确表示政治职位/徽章
      status: 'up-to-date',
      totalRecords: '3.5 Million',
      lastSync: '3 mins ago',
      customContent: (
        <PEPTicker
          updates={pepUpdates}
          lastSync="3 mins ago"
          onItemClick={(update) => console.log('Clicked PEP update:', update)}
        />
      ),
      onViewDetails: () => console.log('View PEP Details'),
      onManage: () => console.log('Manage PEP'),
    },
    {
      id: 'adverse-media',
      name: 'Adverse Media',
      icon: 'warning', // 更明确表示负面/警示媒体报道
      status: 'up-to-date',
      totalRecords: '2.1 Million',
      lastSync: '4 mins ago',
      customContent: (
        <AdverseMediaTicker
          updates={adverseMediaUpdates}
          lastSync="4 mins ago"
          onItemClick={(update) => console.log('Clicked Adverse Media update:', update)}
        />
      ),
      onViewDetails: () => console.log('View Adverse Media Details'),
      onManage: () => console.log('Manage Adverse Media'),
    },
    {
      id: 'criminal-records',
      name: 'Criminal Records Check',
      icon: 'gavel', // 更明确表示法律/犯罪记录
      status: 'up-to-date',
      totalRecords: '1.8 Million',
      lastSync: '5 mins ago',
      customContent: (
        <CriminalRecordsTicker
          updates={criminalRecordsUpdates}
          lastSync="5 mins ago"
          onItemClick={(update) => console.log('Clicked Criminal Record update:', update)}
        />
      ),
      onViewDetails: () => console.log('View Criminal Records Details'),
      onManage: () => console.log('Manage Criminal Records'),
    },
    {
      id: 'regulatory-rules',
      name: 'Regulatory Rules',
      icon: 'policy', // 更明确表示监管政策
      status: 'pending',
      totalRecords: '2,500',
      lastSync: '1 hour ago',
      customContent: (
        <RegulatoryRulesTicker
          updates={regulatoryRulesUpdates}
          lastSync="1 hour ago"
          onItemClick={(update) => console.log('Clicked Regulatory Rule update:', update)}
        />
      ),
      onViewDetails: () => console.log('View Regulatory Rules Details'),
      onManage: () => console.log('Manage Regulatory Rules'),
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 whitespace-nowrap border-b border-border-dark px-4 sm:px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-lg sm:text-xl font-bold leading-tight">
          Compliance Database Management
        </h2>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto sm:ml-4 sm:flex-1 sm:justify-end">
          <label className="flex flex-col !h-10 w-full sm:max-w-[280px] flex-shrink-0">
            <div className="flex items-stretch rounded-lg h-full focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none">
              <div className="text-text-secondary flex items-center justify-center pl-3 pr-3 bg-card-dark rounded-l-lg min-w-[44px] flex-shrink-0">
                <span className="material-symbols-outlined text-text-secondary text-xl">
                  search
                </span>
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-text-primary focus:outline-0 border-none bg-card-dark h-full placeholder:text-text-secondary p-2 text-sm font-normal leading-normal"
                placeholder="Search all databases..."
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </label>
          <button
            onClick={() => setShowReportGeneratorModal(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium flex-shrink-0"
          >
            <span className="material-symbols-outlined text-lg">description</span>
            <span className="hidden sm:inline">Generate Report</span>
          </button>
          <button className="relative flex cursor-pointer items-center justify-center rounded-lg h-10 w-10 min-w-[40px] min-h-[40px] bg-card-dark text-text-secondary hover:text-text-primary transition-colors duration-200 flex-shrink-0">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-primary text-black text-[10px] font-semibold leading-none">
              3
            </span>
          </button>
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 flex-shrink-0" />
        </div>
      </header>

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 flex flex-col gap-2">
            <p className="text-text-secondary text-sm font-medium leading-normal">
              Overall Database Health
            </p>
            <p className="text-green-500 tracking-light text-3xl font-bold leading-tight">
              99.9%
            </p>
            <p className="text-green-500 text-sm font-medium leading-normal flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                arrow_upward
              </span>
              +0.1%
            </p>
          </Card>
          <Card className="p-6 flex flex-col gap-2">
            <p className="text-text-secondary text-sm font-medium leading-normal">
              Jurisdictions Covered
            </p>
            <p className="text-primary tracking-light text-3xl font-bold leading-tight">
              50+
            </p>
            <p className="text-primary text-sm font-medium leading-normal flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                arrow_upward
              </span>
              +2 This Month
            </p>
          </Card>
          <Card className="p-6 flex flex-col gap-2">
            <p className="text-text-secondary text-sm font-medium leading-normal">
              Active Custom Rules
            </p>
            <p className="text-amber-500 tracking-light text-3xl font-bold leading-tight">12</p>
            <p className="text-text-secondary text-sm font-medium leading-normal"> </p>
          </Card>
          <Card className="p-6 flex flex-col gap-2">
            <div className="flex items-start justify-between">
              <p className="text-text-secondary text-sm font-medium leading-normal">
                Last Global Sync
              </p>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 w-fit">
                <span className="material-symbols-outlined text-green-500 text-base" style={{ fontSize: '16px' }}>
                  check_circle
                </span>
                <span className="text-green-500 text-sm font-semibold leading-normal">
                  All integrations healthy
                </span>
              </div>
            </div>
            <p className="text-primary tracking-light text-3xl font-bold leading-tight">
              2 min ago
            </p>
          </Card>
        </div>

        {/* Database Modules */}
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-text-primary">Database Modules</h3>
            <button className="flex h-10 items-center justify-center gap-x-2 rounded-lg border border-border-dark px-4 text-text-primary hover:bg-card-dark transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                add
              </span>
              <p className="text-sm font-medium">Add Custom Alert</p>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {databaseModules.map((module) => (
              <DatabaseModuleCard key={module.id} module={module} />
            ))}
            <RiskSettingsPanel
              riskLevels={riskLevels}
              screeningScope={screeningScope}
              ongoingMeasures={{
                totalTracked: 1250,
                activeAlerts: 23,
                lastUpdate: '5 mins ago',
              }}
            />
          </div>
        </div>

        {/* Regulatory Change Analysis */}
        <RegulatoryChangeCard
          changes={regulatoryChanges}
          onAcknowledge={handleAcknowledgeChange}
          onViewAll={() => setShowAllAlertsModal(true)}
          onRunAnalysis={() => setShowAIAnalysisModal(true)}
        />

        {/* All Alerts Modal */}
        <AllAlertsModal
          isOpen={showAllAlertsModal}
          onClose={() => setShowAllAlertsModal(false)}
          changes={regulatoryChanges}
          onAcknowledge={handleAcknowledgeChange}
        />

        {/* AI Analysis Modal */}
        <AIAnalysisModal
          isOpen={showAIAnalysisModal}
          onClose={() => setShowAIAnalysisModal(false)}
          changes={regulatoryChanges}
          onAcknowledge={handleAcknowledgeChange}
        />

        {/* Active Query Indicator */}
        {activeQueryConditions && activeQueryConditions.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 rounded-lg p-2 text-primary flex items-center justify-center size-10 flex-shrink-0">
                  <span className="material-symbols-outlined">filter_alt</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-text-primary">Active Query</span>
                  <span className="text-xs text-text-secondary">
                    {formatQueryDescription(activeQueryConditions)}
                  </span>
                </div>
              </div>
              <button
                onClick={handleClearQuery}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border-dark text-text-secondary hover:text-text-primary hover:bg-border-dark transition-colors text-sm"
              >
                <span className="material-symbols-outlined text-base">close</span>
                <span>Clear</span>
              </button>
            </div>
          </Card>
        )}

        {/* Saved Queries */}
        {savedQueries.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-text-primary">Saved Queries</h3>
              <button
                onClick={() => setShowQueryBuilderModal(true)}
                className="text-xs text-primary hover:underline"
              >
                View All
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {savedQueries.slice(0, 5).map((query) => (
                <button
                  key={query.id}
                  onClick={() => handleLoadSavedQuery(query)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background-dark/50 border border-border-dark text-text-primary hover:bg-border-dark transition-colors text-sm"
                >
                  <span className="material-symbols-outlined text-base">bookmark</span>
                  <span>{query.name}</span>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Filters and Data Table */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <CustomSelect
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'active', label: 'Active' },
                { value: 'sanctioned', label: 'Sanctioned' },
                { value: 'pep', label: 'PEP' },
                { value: 'cleared', label: 'Cleared' },
                { value: 'criminal', label: 'Criminal Record' },
              ]}
              value={statusFilter}
              onChange={(value) => setStatusFilter(value as DatabaseRecord['status'] | 'all')}
              className="min-w-[160px]"
            />
            <button
              onClick={() => setShowQueryBuilderModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium"
            >
              <span className="material-symbols-outlined text-lg">tune</span>
              <span>Advanced Query</span>
            </button>
            <div className="flex-1"></div>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium">
              <span className="material-symbols-outlined text-lg">download</span>
              <span>Export Data</span>
            </button>
          </div>

          <Card className="p-0">
            <DataTable
              data={filteredRecords}
              columns={columns}
              onRowClick={handleRowClick}
              getRowId={(item) => item.id}
              emptyMessage="No records found"
            />
          </Card>
        </div>
      </div>

      {/* Query Builder Modal */}
      {showQueryBuilderModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => {
            setShowQueryBuilderModal(false);
            setQueryBuilderInitialConditions(undefined);
            setQueryResultCount(undefined);
          }}
        >
          <div
            className="rounded-xl bg-card-dark border border-border-dark shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
            style={{
              width: '100%',
              maxWidth: '1024px',
              minWidth: '0',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-border-dark flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 rounded-lg p-2 text-primary flex items-center justify-center size-10 flex-shrink-0">
                  <span className="material-symbols-outlined">tune</span>
                </div>
                <h3 className="text-lg font-bold text-text-primary">Advanced Query Builder</h3>
              </div>
              <button
                onClick={() => {
                  setShowQueryBuilderModal(false);
                  setQueryBuilderInitialConditions(undefined);
                  setQueryResultCount(undefined);
                }}
                className="flex items-center justify-center size-8 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div
              className="flex-1 overflow-y-auto p-6"
              style={{ width: '100%', minWidth: '0' }}
            >
              <QueryBuilder
                onRunQuery={handleRunQuery}
                onSaveQuery={handleSaveQuery}
                onApplyToMain={handleApplyToMain}
                queryResultCount={queryResultCount}
                initialConditions={queryBuilderInitialConditions}
              />
            </div>
          </div>
        </div>
      )}

      {/* Report Generator Modal */}
      {showReportGeneratorModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowReportGeneratorModal(false)}
        >
          <div
            className="rounded-xl bg-card-dark border border-border-dark shadow-2xl w-full max-w-xl overflow-hidden flex flex-col"
            style={{
              width: '100%',
              maxWidth: '576px',
              minWidth: '400px',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-border-dark flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 rounded-lg p-2 text-primary flex items-center justify-center size-10 flex-shrink-0">
                  <span className="material-symbols-outlined">description</span>
                </div>
                <h3 className="text-lg font-bold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                  Generate Compliance Report
                </h3>
              </div>
              <button
                onClick={() => setShowReportGeneratorModal(false)}
                className="flex items-center justify-center size-8 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div
              className="flex-1 overflow-y-auto p-6"
              style={{ width: '100%', minWidth: '0' }}
            >
              <ReportGenerator
                onGenerate={(type) => {
                  console.log('Generate report:', type);
                  // TODO: 可以添加成功提示后关闭模态窗
                }}
                onExport={(format) => {
                  console.log('Export report:', format);
                  // TODO: 可以添加导出成功提示
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
