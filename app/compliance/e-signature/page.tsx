'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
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

// Helper function to generate ISO date string N days ago
const getDateDaysAgo = (daysAgo: number, hours: number = 10, minutes: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

// Helper function to generate ISO date string N days in the future
const getDateDaysFuture = (daysFuture: number, hours: number = 10, minutes: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysFuture);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

const mockSignatures: ESignature[] = [
  {
    id: 'sig1',
    documentName: 'Compliance Agreement - Tech Corp Ltd',
    signerName: 'John Smith',
    signerEmail: 'john.smith@example.com',
    status: 'signed',
    sentAt: getDateDaysAgo(5, 10, 0), // 5 days ago
    signedAt: getDateDaysAgo(5, 14, 30), // Same day, 4.5 hours later
    expiresAt: getDateDaysFuture(2, 10, 0), // 2 days in the future
    reminderCount: 0,
    applicantId: 'APP-82345',
  },
  {
    id: 'sig2',
    documentName: 'Terms and Conditions - Finance Group',
    signerName: 'Jane Doe',
    signerEmail: 'jane.doe@example.com',
    status: 'pending',
    sentAt: getDateDaysAgo(3, 9, 0), // 3 days ago
    expiresAt: getDateDaysFuture(4, 9, 0), // 4 days in the future
    reminderCount: 1,
    applicantId: 'APP-82344',
  },
  {
    id: 'sig3',
    documentName: 'Service Agreement - Global Trading',
    signerName: 'Michael Chen',
    signerEmail: 'michael.chen@example.com',
    status: 'sent',
    sentAt: getDateDaysAgo(2, 11, 0), // 2 days ago
    expiresAt: getDateDaysFuture(5, 11, 0), // 5 days in the future
    reminderCount: 0,
    applicantId: 'APP-82343',
  },
  {
    id: 'sig4',
    documentName: 'Compliance Declaration - Investment Holdings',
    signerName: 'Emily Wang',
    signerEmail: 'emily.wang@example.com',
    status: 'declined',
    sentAt: getDateDaysAgo(7, 8, 0), // 7 days ago
    expiresAt: getDateDaysFuture(1, 8, 0), // 1 day in the future
    reminderCount: 2,
    applicantId: 'APP-82342',
  },
  {
    id: 'sig5',
    documentName: 'Agreement - Digital Solutions',
    signerName: 'Robert Kim',
    signerEmail: 'robert.kim@example.com',
    status: 'expired',
    sentAt: getDateDaysAgo(25, 10, 0), // 25 days ago
    expiresAt: getDateDaysAgo(18, 10, 0), // 18 days ago (expired)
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
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Get unique team members and projects from mock data
  const teamMembers = useMemo(() => {
    const members = new Set(mockSignatures.map(sig => sig.signerName));
    return Array.from(members).sort();
  }, []);

  const projects = useMemo(() => {
    const projs = new Set(mockSignatures.map(sig => {
      // Extract project name from document name (e.g., "Compliance Agreement - Tech Corp Ltd" -> "Tech Corp Ltd")
      const match = sig.documentName.match(/- (.+)$/);
      return match ? match[1] : 'Other';
    }));
    return Array.from(projs).sort();
  }, []);

  // Apply filters and sorting
  const filteredSignatures = useMemo(() => {
    let filtered = mockSignatures.filter((sig) => {
      const matchesSearch =
        searchQuery === '' ||
        sig.documentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.signerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.signerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sig.applicantId?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || sig.status === statusFilter;
      const matchesTeamMember = teamMemberFilter === 'all' || sig.signerName === teamMemberFilter;
      const matchesProject = (() => {
        if (projectFilter === 'all') return true;
        const match = sig.documentName.match(/- (.+)$/);
        const projectName = match ? match[1] : 'Other';
        return projectName === projectFilter;
      })();

      return matchesSearch && matchesStatus && matchesTeamMember && matchesProject;
    });

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-created':
          return new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime();
        case 'date-signed':
          if (!a.signedAt && !b.signedAt) return 0;
          if (!a.signedAt) return 1;
          if (!b.signedAt) return -1;
          return new Date(b.signedAt).getTime() - new Date(a.signedAt).getTime();
        case 'document-name':
          return a.documentName.localeCompare(b.documentName);
        case 'signer-name':
          return a.signerName.localeCompare(b.signerName);
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchQuery, statusFilter, teamMemberFilter, projectFilter, sortBy]);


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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdown && !(event.target as Element).closest('.dropdown-container')) {
        setOpenDropdown(null);
      }
    };

    if (openDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openDropdown]);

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

  const sortOptions = [
    { value: 'date-created', label: 'Date Created' },
    { value: 'date-signed', label: 'Date Signed' },
    { value: 'document-name', label: 'Document Name' },
    { value: 'signer-name', label: 'Signer Name' },
  ];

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
      sortable: true,
      render: (item) => (
        <div className="text-text-primary text-sm font-normal">
            {item.documentName}
        </div>
      ),
    },
    {
      key: 'signerName',
      label: 'Assignee',
      sortable: true,
      render: (item) => (
        <div className="text-text-secondary text-sm font-normal">
          {item.signerName}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortFn: (a, b) => {
        const statusOrder: Record<ESignature['status'], number> = {
          pending: 1,
          sent: 2,
          signed: 3,
          declined: 4,
          expired: 5,
        };
        return statusOrder[a.status] - statusOrder[b.status];
      },
      render: (item) => {
        const status = statusMap[item.status];
        return <StatusBadge status={status.type} label={status.label} />;
      },
    },
    {
      key: 'sentAt',
      label: 'Last Updated',
      sortable: true,
      sortFn: (a, b) => {
        const aDate = new Date(a.signedAt || a.sentAt).getTime();
        const bDate = new Date(b.signedAt || b.sentAt).getTime();
        return aDate - bDate;
      },
      render: (item) => (
        <span className="text-text-secondary text-sm font-normal">
          {formatDate(item.signedAt || item.sentAt)}
        </span>
      ),
    },
    {
      key: 'expiresAt',
      label: 'Due Date',
      sortable: true,
      sortFn: (a, b) => {
        const aDate = new Date(a.expiresAt).getTime();
        const bDate = new Date(b.expiresAt).getTime();
        return aDate - bDate;
      },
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
              {/* Status Filter */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
                  className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-card-dark border border-border-dark pl-3 pr-2 hover:bg-white/5 hover:border-primary/50 transition-colors"
                >
                  <p className="text-text-primary text-sm font-medium leading-normal">Status: {statusFilter === 'all' ? 'All' : statusMap[statusFilter].label}</p>
                  <span className={`material-symbols-outlined text-text-secondary transition-transform ${openDropdown === 'status' ? 'rotate-180' : ''}`}>arrow_drop_down</span>
                </button>
                {openDropdown === 'status' && (
                  <div className="absolute top-full left-0 mt-1 z-50 min-w-[160px] bg-card-dark border border-border-dark rounded-lg shadow-xl overflow-hidden">
                    <button
                      onClick={() => {
                        setStatusFilter('all');
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                        statusFilter === 'all'
                          ? 'bg-primary/20 text-primary'
                          : 'text-text-primary hover:bg-white/5'
                      }`}
                    >
                      All
                    </button>
                    {Object.entries(statusMap).map(([key, value]) => (
                      <button
                        key={key}
                        onClick={() => {
                          setStatusFilter(key as ESignature['status']);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                          statusFilter === key
                            ? 'bg-primary/20 text-primary'
                            : 'text-text-primary hover:bg-white/5'
                        }`}
                      >
                        {value.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Team Member Filter */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'teamMember' ? null : 'teamMember')}
                  className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-card-dark border border-border-dark pl-3 pr-2 hover:bg-white/5 hover:border-primary/50 transition-colors"
                >
                  <p className="text-text-primary text-sm font-medium leading-normal">
                    Team Member: {teamMemberFilter === 'all' ? 'All' : teamMemberFilter}
                  </p>
                  <span className={`material-symbols-outlined text-text-secondary transition-transform ${openDropdown === 'teamMember' ? 'rotate-180' : ''}`}>arrow_drop_down</span>
                </button>
                {openDropdown === 'teamMember' && (
                  <div className="absolute top-full left-0 mt-1 z-50 min-w-[180px] max-h-[200px] overflow-y-auto bg-card-dark border border-border-dark rounded-lg shadow-xl">
                    <button
                      onClick={() => {
                        setTeamMemberFilter('all');
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                        teamMemberFilter === 'all'
                          ? 'bg-primary/20 text-primary'
                          : 'text-text-primary hover:bg-white/5'
                      }`}
                    >
                      All
                    </button>
                    {teamMembers.map((member) => (
                      <button
                        key={member}
                        onClick={() => {
                          setTeamMemberFilter(member);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                          teamMemberFilter === member
                            ? 'bg-primary/20 text-primary'
                            : 'text-text-primary hover:bg-white/5'
                        }`}
                      >
                        {member}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Project Filter */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'project' ? null : 'project')}
                  className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-card-dark border border-border-dark pl-3 pr-2 hover:bg-white/5 hover:border-primary/50 transition-colors"
                >
                  <p className="text-text-primary text-sm font-medium leading-normal">
                    Project: {projectFilter === 'all' ? 'All' : projectFilter}
                  </p>
                  <span className={`material-symbols-outlined text-text-secondary transition-transform ${openDropdown === 'project' ? 'rotate-180' : ''}`}>arrow_drop_down</span>
                </button>
                {openDropdown === 'project' && (
                  <div className="absolute top-full left-0 mt-1 z-50 min-w-[180px] max-h-[200px] overflow-y-auto bg-card-dark border border-border-dark rounded-lg shadow-xl">
                    <button
                      onClick={() => {
                        setProjectFilter('all');
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                        projectFilter === 'all'
                          ? 'bg-primary/20 text-primary'
                          : 'text-text-primary hover:bg-white/5'
                      }`}
                    >
                      All
                    </button>
                    {projects.map((project) => (
                      <button
                        key={project}
                        onClick={() => {
                          setProjectFilter(project);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                          projectFilter === project
                            ? 'bg-primary/20 text-primary'
                            : 'text-text-primary hover:bg-white/5'
                        }`}
                      >
                        {project}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Sort By */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'sortBy' ? null : 'sortBy')}
                  className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-card-dark border border-border-dark pl-3 pr-2 hover:bg-white/5 hover:border-primary/50 transition-colors"
                >
                  <p className="text-text-primary text-sm font-medium leading-normal">
                    Sort by: {sortOptions.find(opt => opt.value === sortBy)?.label || 'Date Created'}
                  </p>
                  <span className={`material-symbols-outlined text-text-secondary transition-transform ${openDropdown === 'sortBy' ? 'rotate-180' : ''}`}>arrow_drop_down</span>
                </button>
                {openDropdown === 'sortBy' && (
                  <div className="absolute top-full left-0 mt-1 z-50 min-w-[160px] bg-card-dark border border-border-dark rounded-lg shadow-xl overflow-hidden">
                    {sortOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          setSortBy(option.value);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                          sortBy === option.value
                            ? 'bg-primary/20 text-primary'
                            : 'text-text-primary hover:bg-white/5'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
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
