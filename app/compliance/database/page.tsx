'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DataTable, Column } from '@/components/compliance/DataTable';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';

interface DatabaseRecord {
  id: string;
  entityName: string;
  entityType: 'company' | 'individual';
  jurisdiction: string;
  status: 'active' | 'sanctioned' | 'pep' | 'cleared';
  lastUpdated: string;
  riskScore: number;
  dataSource: string;
}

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
];

const statusMap: Record<DatabaseRecord['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  active: { label: 'Active', type: 'success' },
  sanctioned: { label: 'Sanctioned', type: 'error' },
  pep: { label: 'PEP', type: 'warning' },
  cleared: { label: 'Cleared', type: 'success' },
};

export default function DatabasePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DatabaseRecord['status'] | 'all'>('all');

  const filteredRecords = useMemo(() => {
    return mockRecords.filter((record) => {
      const matchesSearch =
        searchQuery === '' ||
        record.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.jurisdiction.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || record.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter]);

  const handleRowClick = (record: DatabaseRecord) => {
    router.push(`/compliance/database/${record.id}`);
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
    if (score >= 70) return 'text-red-500';
    if (score >= 40) return 'text-amber-500';
    return 'text-primary';
  };

  const columns: Column<DatabaseRecord>[] = [
    {
      key: 'entityName',
      label: 'Entity Name',
      render: (item) => (
        <Link
          href={`/compliance/database/${item.id}`}
          className="text-primary hover:underline font-medium"
          onClick={(e) => e.stopPropagation()}
        >
          {item.entityName}
        </Link>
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

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">Compliance Database</h2>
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
                placeholder="Search entities..."
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </label>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium flex-shrink-0">
            <span className="material-symbols-outlined text-lg">upload</span>
            <span>Import Data</span>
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

      <div className="p-8">
        <div className="mb-6 flex items-center gap-4">
          <select
            className="px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as DatabaseRecord['status'] | 'all')}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="sanctioned">Sanctioned</option>
            <option value="pep">PEP</option>
            <option value="cleared">Cleared</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Total Records</p>
            <p className="text-text-primary text-2xl font-bold">{mockRecords.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Sanctioned</p>
            <p className="text-red-500 text-2xl font-bold">
              {mockRecords.filter((r) => r.status === 'sanctioned').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">PEP</p>
            <p className="text-amber-500 text-2xl font-bold">
              {mockRecords.filter((r) => r.status === 'pep').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">High Risk</p>
            <p className="text-red-500 text-2xl font-bold">
              {mockRecords.filter((r) => r.riskScore >= 70).length}
            </p>
          </Card>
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
    </>
  );
}
