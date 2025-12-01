'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DataTable, Column } from '@/components/compliance/DataTable';
import { FilterBar, Filter } from '@/components/compliance/FilterBar';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';

interface ESignature {
  id: string;
  documentName: string;
  signerName: string;
  signerEmail: string;
  status: 'pending' | 'sent' | 'signed' | 'declined' | 'expired';
  sentAt: string;
  signedAt?: string;
  expiresAt: string;
  reminderCount: number;
  applicantId?: string;
}

const mockSignatures: ESignature[] = [
  {
    id: 'sig1',
    documentName: 'Compliance Agreement - Tech Corp Ltd',
    signerName: 'John Smith',
    signerEmail: 'john.smith@example.com',
    status: 'signed',
    sentAt: '2024-11-28T10:00:00Z',
    signedAt: '2024-11-28T14:30:00Z',
    expiresAt: '2024-12-05T10:00:00Z',
    reminderCount: 0,
    applicantId: 'APP-82345',
  },
  {
    id: 'sig2',
    documentName: 'Terms and Conditions - Finance Group',
    signerName: 'Jane Doe',
    signerEmail: 'jane.doe@example.com',
    status: 'pending',
    sentAt: '2024-11-30T09:00:00Z',
    expiresAt: '2024-12-07T09:00:00Z',
    reminderCount: 1,
    applicantId: 'APP-82344',
  },
  {
    id: 'sig3',
    documentName: 'Service Agreement - Global Trading',
    signerName: 'Michael Chen',
    signerEmail: 'michael.chen@example.com',
    status: 'sent',
    sentAt: '2024-11-30T11:00:00Z',
    expiresAt: '2024-12-07T11:00:00Z',
    reminderCount: 0,
    applicantId: 'APP-82343',
  },
  {
    id: 'sig4',
    documentName: 'Compliance Declaration - Investment Holdings',
    signerName: 'Emily Wang',
    signerEmail: 'emily.wang@example.com',
    status: 'declined',
    sentAt: '2024-11-29T08:00:00Z',
    expiresAt: '2024-12-06T08:00:00Z',
    reminderCount: 2,
    applicantId: 'APP-82342',
  },
  {
    id: 'sig5',
    documentName: 'Agreement - Digital Solutions',
    signerName: 'Robert Kim',
    signerEmail: 'robert.kim@example.com',
    status: 'expired',
    sentAt: '2024-11-20T10:00:00Z',
    expiresAt: '2024-11-27T10:00:00Z',
    reminderCount: 3,
    applicantId: 'APP-82341',
  },
];

const statusMap: Record<ESignature['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  pending: { label: 'Pending', type: 'pending' },
  sent: { label: 'Sent', type: 'info' },
  signed: { label: 'Signed', type: 'success' },
  declined: { label: 'Declined', type: 'error' },
  expired: { label: 'Expired', type: 'warning' },
};

export default function ESignaturePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ESignature['status'] | 'all'>('all');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Filter[]>([]);

  // Apply filters
  const filteredSignatures = useMemo(() => {
    return mockSignatures.filter((sig) => {
      const matchesSearch =
        searchQuery === '' ||
        sig.documentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.signerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.signerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.applicantId?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || sig.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter]);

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
    setFilters(newFilters);
  }, [statusFilter]);

  const handleRemoveFilter = (id: string) => {
    if (id === 'status') {
      setStatusFilter('all');
    }
  };

  const handleClearAllFilters = () => {
    setStatusFilter('all');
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
      setSelectedRows(new Set(filteredSignatures.map((sig) => sig.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleRowClick = (sig: ESignature) => {
    router.push(`/compliance/e-signature/${sig.id}`);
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

  const isExpiringSoon = (expiresAt: string) => {
    const expiry = new Date(expiresAt);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 3 && daysUntilExpiry > 0;
  };

  const columns: Column<ESignature>[] = [
    {
      key: 'documentName',
      label: 'Document',
      render: (item) => (
        <div>
          <Link
            href={`/compliance/e-signature/${item.id}`}
            className="text-primary hover:underline font-medium"
            onClick={(e) => e.stopPropagation()}
          >
            {item.documentName}
          </Link>
          {item.applicantId && (
            <p className="text-text-secondary text-xs mt-1">Applicant: {item.applicantId}</p>
          )}
        </div>
      ),
    },
    {
      key: 'signerName',
      label: 'Signer',
      render: (item) => (
        <div>
          <p className="text-text-primary font-medium">{item.signerName}</p>
          <p className="text-text-secondary text-xs">{item.signerEmail}</p>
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
      key: 'sentAt',
      label: 'Sent',
      render: (item) => (
        <span className="text-text-secondary text-sm">{formatDate(item.sentAt)}</span>
      ),
    },
    {
      key: 'signedAt',
      label: 'Signed',
      render: (item) => (
        <span className="text-text-secondary text-sm">
          {item.signedAt ? formatDate(item.signedAt) : '-'}
        </span>
      ),
    },
    {
      key: 'expiresAt',
      label: 'Expires',
      render: (item) => {
        const isExpiring = isExpiringSoon(item.expiresAt);
        return (
          <span className={`text-sm ${isExpiring ? 'text-amber-500 font-medium' : 'text-text-secondary'}`}>
            {formatDate(item.expiresAt)}
            {isExpiring && (
              <span className="material-symbols-outlined text-amber-500 text-sm ml-1">warning</span>
            )}
          </span>
        );
      },
    },
    {
      key: 'reminderCount',
      label: 'Reminders',
      render: (item) => (
        <div className="flex items-center gap-1">
          <span className="text-text-secondary text-sm">{item.reminderCount}</span>
          {item.reminderCount > 0 && (
            <span className="material-symbols-outlined text-amber-500 text-sm">notifications_active</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">E-Signature Management</h2>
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
                placeholder="Search documents, signers..."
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
                <span className="material-symbols-outlined text-lg">send</span>
                <span>Send Reminder</span>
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
              onChange={(e) => setStatusFilter(e.target.value as ESignature['status'] | 'all')}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="sent">Sent</option>
              <option value="signed">Signed</option>
              <option value="declined">Declined</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="flex-1" />
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium">
            <span className="material-symbols-outlined text-lg">add</span>
            <span>New Signature Request</span>
          </button>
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
            <p className="text-text-primary text-2xl font-bold">{mockSignatures.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Pending</p>
            <p className="text-text-primary text-2xl font-bold">
              {mockSignatures.filter((s) => s.status === 'pending' || s.status === 'sent').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Signed</p>
            <p className="text-primary text-2xl font-bold">
              {mockSignatures.filter((s) => s.status === 'signed').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Expiring Soon</p>
            <p className="text-amber-500 text-2xl font-bold">
              {mockSignatures.filter((s) => isExpiringSoon(s.expiresAt)).length}
            </p>
          </Card>
        </div>

        {/* Data Table */}
        <Card className="p-0">
          <DataTable
            data={filteredSignatures}
            columns={columns}
            onRowClick={handleRowClick}
            selectable
            selectedRows={selectedRows}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            getRowId={(item) => item.id}
            emptyMessage="No signature requests found"
          />
        </Card>
      </div>
    </>
  );
}
