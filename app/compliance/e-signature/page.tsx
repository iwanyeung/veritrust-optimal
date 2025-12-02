'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable, Column } from '@/components/compliance/DataTable';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { ESignatureDetailPanel } from '@/components/compliance/ESignatureDetailPanel';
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
  pending: { label: 'Awaiting Review', type: 'warning' },
  sent: { label: 'Pending Signatures', type: 'info' },
  signed: { label: 'Completed', type: 'success' },
  declined: { label: 'Rejected', type: 'error' },
  expired: { label: 'Expired', type: 'warning' },
};

export default function ESignaturePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ESignature['status'] | 'all'>('all');
  const [teamMemberFilter, setTeamMemberFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date-created');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [selectedSignature, setSelectedSignature] = useState<ESignature | null>(
    mockSignatures.length > 0 ? mockSignatures[0] : null
  );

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
    setSelectedSignature(sig);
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

  // Calculate status counts
  const statusCounts = useMemo(() => {
    return {
      all: mockSignatures.length,
      pending: mockSignatures.filter((s) => s.status === 'pending').length,
      sent: mockSignatures.filter((s) => s.status === 'sent').length,
      signed: mockSignatures.filter((s) => s.status === 'signed').length,
      declined: mockSignatures.filter((s) => s.status === 'declined').length,
      expired: mockSignatures.filter((s) => s.status === 'expired').length,
    };
  }, []);

  const columns: Column<ESignature>[] = [
    {
      key: 'documentName',
      label: 'Document',
      render: (item) => (
        <div className="text-text-primary text-sm font-normal">
            {item.documentName}
        </div>
      ),
    },
    {
      key: 'signerName',
      label: 'Assignee',
      render: (item) => (
        <div className="text-text-secondary text-sm font-normal">
          {item.signerName}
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
      label: 'Last Updated',
      render: (item) => (
        <span className="text-text-secondary text-sm font-normal">
          {formatDate(item.signedAt || item.sentAt)}
        </span>
      ),
    },
    {
      key: 'expiresAt',
      label: 'Due Date',
      render: (item) => {
        const expiryDate = new Date(item.expiresAt);
        const dateStr = expiryDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        return (
          <span className="text-text-secondary text-sm font-normal">
            {dateStr}
          </span>
        );
      },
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
          <button
            onClick={() => router.push('/compliance/e-signature/new')}
            className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-background-dark text-sm font-bold leading-normal tracking-[0.015em] hover:bg-primary/90 transition-colors"
          >
            <span className="truncate">New Signature Request</span>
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

      <main className="flex-1 p-8 grid grid-cols-12 gap-6">
        {/* Left Column - Table */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          {/* Status Counters */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <Card className="p-3 cursor-pointer hover:bg-primary/10 transition-colors" onClick={() => setStatusFilter('all')}>
              <p className="text-text-secondary text-xs font-medium mb-1">Total</p>
              <p className="text-text-primary text-xl font-bold">{statusCounts.all}</p>
            </Card>
            <Card className="p-3 cursor-pointer hover:bg-primary/10 transition-colors" onClick={() => setStatusFilter('pending')}>
              <p className="text-text-secondary text-xs font-medium mb-1">Awaiting Review</p>
              <p className="text-amber-500 text-xl font-bold">{statusCounts.pending}</p>
            </Card>
            <Card className="p-3 cursor-pointer hover:bg-primary/10 transition-colors" onClick={() => setStatusFilter('sent')}>
              <p className="text-text-secondary text-xs font-medium mb-1">Pending Signatures</p>
              <p className="text-status-blue text-xl font-bold">{statusCounts.sent}</p>
            </Card>
            <Card className="p-3 cursor-pointer hover:bg-primary/10 transition-colors" onClick={() => setStatusFilter('signed')}>
              <p className="text-text-secondary text-xs font-medium mb-1">Completed</p>
              <p className="text-status-green text-xl font-bold">{statusCounts.signed}</p>
            </Card>
            <Card className="p-3 cursor-pointer hover:bg-primary/10 transition-colors" onClick={() => setStatusFilter('declined')}>
              <p className="text-text-secondary text-xs font-medium mb-1">Rejected</p>
              <p className="text-status-red text-xl font-bold">{statusCounts.declined}</p>
            </Card>
            <Card className="p-3 cursor-pointer hover:bg-primary/10 transition-colors" onClick={() => setStatusFilter('expired')}>
              <p className="text-text-secondary text-xs font-medium mb-1">Expired</p>
              <p className="text-amber-500 text-xl font-bold">{statusCounts.expired}</p>
            </Card>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => {}}
                className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-container-dark pl-3 pr-2 hover:bg-white/10 transition-colors"
              >
                <p className="text-text-primary text-sm font-medium leading-normal">Status: {statusFilter === 'all' ? 'All' : statusMap[statusFilter].label}</p>
                <span className="material-symbols-outlined text-text-secondary">arrow_drop_down</span>
              </button>
              <button
                onClick={() => {}}
                className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-container-dark pl-3 pr-2 hover:bg-white/10 transition-colors"
              >
                <p className="text-text-primary text-sm font-medium leading-normal">Team Member</p>
                <span className="material-symbols-outlined text-text-secondary">arrow_drop_down</span>
              </button>
              <button
                onClick={() => {}}
                className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-container-dark pl-3 pr-2 hover:bg-white/10 transition-colors"
              >
                <p className="text-text-primary text-sm font-medium leading-normal">Project</p>
                <span className="material-symbols-outlined text-text-secondary">arrow_drop_down</span>
              </button>
              <button
                onClick={() => {}}
                className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-container-dark pl-3 pr-2 hover:bg-white/10 transition-colors"
              >
                <p className="text-text-primary text-sm font-medium leading-normal">Sort by: Date Created</p>
                <span className="material-symbols-outlined text-text-secondary">arrow_drop_down</span>
          </button>
        </div>
        </div>
          <div className="@container overflow-x-auto">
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
          </div>
      </div>

        {/* Right Column - Detail Panel */}
        <ESignatureDetailPanel
          signature={selectedSignature}
          onClose={() => setSelectedSignature(null)}
        />
      </main>
    </>
  );
}
