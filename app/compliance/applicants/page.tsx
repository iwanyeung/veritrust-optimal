'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DataTable, Column } from '@/components/compliance/DataTable';
import { FilterBar, Filter } from '@/components/compliance/FilterBar';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';

interface Applicant {
  id: string;
  applicationId: string;
  name: string;
  email: string;
  company: string;
  jurisdiction: string;
  status: 'pending' | 'in_review' | 'approved' | 'rejected';
  riskLevel: 'low' | 'medium' | 'high';
  submittedAt: string;
  assignedTo?: string;
  aiConfidence?: number;
}

const mockApplicants: Applicant[] = [
  {
    id: '1',
    applicationId: 'APP-82345',
    name: 'John Smith',
    email: 'john.smith@example.com',
    company: 'Tech Corp Ltd',
    jurisdiction: 'Hong Kong',
    status: 'pending',
    riskLevel: 'low',
    submittedAt: '2024-11-30T10:30:00Z',
    aiConfidence: 0.92,
  },
  {
    id: '2',
    applicationId: 'APP-82344',
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    company: 'Finance Group Inc',
    jurisdiction: 'Singapore',
    status: 'in_review',
    riskLevel: 'high',
    submittedAt: '2024-11-30T09:15:00Z',
    assignedTo: 'Sarah Johnson',
    aiConfidence: 0.45,
  },
  {
    id: '3',
    applicationId: 'APP-82343',
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    company: 'Global Trading Co',
    jurisdiction: 'Hong Kong',
    status: 'approved',
    riskLevel: 'low',
    submittedAt: '2024-11-29T14:20:00Z',
    assignedTo: 'David Lee',
    aiConfidence: 0.95,
  },
  {
    id: '4',
    applicationId: 'APP-82342',
    name: 'Emily Wang',
    email: 'emily.wang@example.com',
    company: 'Investment Holdings',
    jurisdiction: 'United Kingdom',
    status: 'rejected',
    riskLevel: 'high',
    submittedAt: '2024-11-29T11:45:00Z',
    assignedTo: 'Sarah Johnson',
    aiConfidence: 0.32,
  },
  {
    id: '5',
    applicationId: 'APP-82341',
    name: 'Robert Kim',
    email: 'robert.kim@example.com',
    company: 'Digital Solutions',
    jurisdiction: 'Singapore',
    status: 'in_review',
    riskLevel: 'medium',
    submittedAt: '2024-11-28T16:00:00Z',
    assignedTo: 'David Lee',
    aiConfidence: 0.78,
  },
];

const statusMap: Record<Applicant['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  pending: { label: 'Pending', type: 'pending' },
  in_review: { label: 'In Review', type: 'info' },
  approved: { label: 'Approved', type: 'success' },
  rejected: { label: 'Rejected', type: 'error' },
};

const riskLevelMap: Record<Applicant['riskLevel'], { label: string; type: 'success' | 'warning' | 'error' }> = {
  low: { label: 'Low', type: 'success' },
  medium: { label: 'Medium', type: 'warning' },
  high: { label: 'High', type: 'error' },
};

export default function ApplicantsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Applicant['status'] | 'all'>('all');
  const [riskFilter, setRiskFilter] = useState<Applicant['riskLevel'] | 'all'>('all');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Filter[]>([]);

  // Apply filters
  const filteredApplicants = useMemo(() => {
    return mockApplicants.filter((applicant) => {
      const matchesSearch =
        searchQuery === '' ||
        applicant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        applicant.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        applicant.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        applicant.company.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || applicant.status === statusFilter;
      const matchesRisk = riskFilter === 'all' || applicant.riskLevel === riskFilter;

      return matchesSearch && matchesStatus && matchesRisk;
    });
  }, [searchQuery, statusFilter, riskFilter]);

  // Update filters display
  useMemo(() => {
    const newFilters: Filter[] = [];
    if (statusFilter !== 'all') {
      newFilters.push({
        id: 'status',
        label: 'Status',
        value: statusMap[statusFilter].label,
      });
    }
    if (riskFilter !== 'all') {
      newFilters.push({
        id: 'risk',
        label: 'Risk Level',
        value: riskLevelMap[riskFilter].label,
      });
    }
    setFilters(newFilters);
  }, [statusFilter, riskFilter]);

  const handleRemoveFilter = (id: string) => {
    if (id === 'status') {
      setStatusFilter('all');
    } else if (id === 'risk') {
      setRiskFilter('all');
    }
  };

  const handleClearAllFilters = () => {
    setStatusFilter('all');
    setRiskFilter('all');
    setSearchQuery('');
  };

  const handleSelectRow = (id: string, selected: boolean) => {
    const newSelected = new Set(selectedRows);
    if (selected) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedRows(newSelected);
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedRows(new Set(filteredApplicants.map((a) => a.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleRowClick = (applicant: Applicant) => {
    router.push(`/compliance/applicants/${applicant.id}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const columns: Column<Applicant>[] = [
    {
      key: 'applicationId',
      label: 'Application ID',
      render: (item) => (
        <Link
          href={`/compliance/applicants/${item.id}`}
          className="text-primary hover:underline font-medium"
          onClick={(e) => e.stopPropagation()}
        >
          {item.applicationId}
        </Link>
      ),
    },
    {
      key: 'name',
      label: 'Applicant',
      render: (item) => (
        <div>
          <p className="text-text-primary font-medium">{item.name}</p>
          <p className="text-text-secondary text-xs">{item.email}</p>
        </div>
      ),
    },
    {
      key: 'company',
      label: 'Company',
      render: (item) => (
        <div>
          <p className="text-text-primary">{item.company}</p>
          <p className="text-text-secondary text-xs">{item.jurisdiction}</p>
        </div>
      ),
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
      key: 'riskLevel',
      label: 'Risk Level',
      render: (item) => {
        const risk = riskLevelMap[item.riskLevel];
        return <StatusBadge status={risk.type} label={risk.label} />;
      },
    },
    {
      key: 'assignedTo',
      label: 'Assigned To',
      render: (item) => (
        <span className="text-text-primary">{item.assignedTo || 'Unassigned'}</span>
      ),
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (item) => (
        <span className="text-text-secondary text-sm">{formatDate(item.submittedAt)}</span>
      ),
    },
    {
      key: 'aiConfidence',
      label: 'AI Confidence',
      render: (item) => {
        if (!item.aiConfidence) return <span className="text-text-secondary">-</span>;
        const percentage = Math.round(item.aiConfidence * 100);
        const color = item.aiConfidence >= 0.8 ? 'text-primary' : item.aiConfidence >= 0.5 ? 'text-amber-500' : 'text-red-500';
        return (
          <div className="flex items-center gap-2">
            <span className={`text-sm font-medium ${color}`}>{percentage}%</span>
            {item.aiConfidence >= 0.8 && (
              <span className="material-symbols-outlined text-primary text-sm">auto_awesome</span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">Applicants Management</h2>
        <div className="flex items-center gap-3 ml-4 flex-1 justify-end">
          <label className="flex flex-col !h-10 max-w-[280px] flex-shrink-0">
            <div className="flex items-stretch rounded-lg h-full focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none">
              <div className="text-text-secondary flex items-center justify-center pl-3 pr-3 bg-card-dark rounded-l-lg min-w-[44px] flex-shrink-0">
                <span className="material-symbols-outlined text-text-secondary text-xl">
                  search
                </span>
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-text-primary focus:outline-0 border-none bg-card-dark h-full placeholder:text-text-secondary p-2 text-sm font-normal leading-normal"
                placeholder="Search applicants, companies, IDs..."
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </label>
          {selectedRows.size > 0 && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-text-secondary text-sm">{selectedRows.size} selected</span>
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors text-sm font-medium">
                <span className="material-symbols-outlined text-lg">batch_prediction</span>
                <span>Batch Review</span>
              </button>
            </div>
          )}
          <button className="relative flex cursor-pointer items-center justify-center rounded-lg h-10 w-10 min-w-[40px] min-h-[40px] bg-card-dark text-text-secondary hover:text-text-primary transition-colors duration-200 flex-shrink-0">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-primary text-black text-[10px] font-semibold leading-none">
              3
            </span>
          </button>
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 flex-shrink-0" />
        </div>
      </header>

      <div className="p-8">
        {/* Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-text-secondary text-sm font-medium">Status:</label>
            <select
              className="px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as Applicant['status'] | 'all')}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="in_review">In Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-text-secondary text-sm font-medium">Risk Level:</label>
            <select
              className="px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as Applicant['riskLevel'] | 'all')}
            >
              <option value="all">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="flex-1" />
          <Link
            href="/compliance/applicants/review"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            <span className="material-symbols-outlined text-lg">rate_review</span>
            <span>New Review</span>
          </Link>
        </div>

        {/* Active Filters */}
        <FilterBar
          filters={filters}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={handleClearAllFilters}
        />

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Total</p>
            <p className="text-text-primary text-2xl font-bold">{mockApplicants.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Pending</p>
            <p className="text-text-primary text-2xl font-bold">
              {mockApplicants.filter((a) => a.status === 'pending').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">In Review</p>
            <p className="text-text-primary text-2xl font-bold">
              {mockApplicants.filter((a) => a.status === 'in_review').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">High Risk</p>
            <p className="text-red-500 text-2xl font-bold">
              {mockApplicants.filter((a) => a.riskLevel === 'high').length}
            </p>
          </Card>
        </div>

        {/* Data Table */}
        <Card className="p-0">
          <DataTable
            data={filteredApplicants}
            columns={columns}
            onRowClick={handleRowClick}
            selectable
            selectedRows={selectedRows}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            getRowId={(item) => item.id}
            emptyMessage="No applicants found"
          />
        </Card>
      </div>
    </>
  );
}
