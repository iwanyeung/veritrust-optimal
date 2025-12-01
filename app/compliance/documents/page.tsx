'use client';

import { useState, useMemo } from 'react';
import { DataTable, Column } from '@/components/compliance/DataTable';
import { FilterBar, Filter } from '@/components/compliance/FilterBar';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Card } from '@/components/shared/Card';

interface Document {
  id: string;
  name: string;
  type: string;
  category: string;
  applicantId?: string;
  applicantName?: string;
  status: 'verified' | 'pending' | 'flagged' | 'expired';
  uploadedAt: string;
  uploadedBy: string;
  size: string;
  version: number;
  tags: string[];
}

const mockDocuments: Document[] = [
  {
    id: 'doc1',
    name: 'Passport_John_Smith.pdf',
    type: 'Identity Document',
    category: 'KYC',
    applicantId: 'APP-82345',
    applicantName: 'John Smith',
    status: 'verified',
    uploadedAt: '2024-11-30T10:25:00Z',
    uploadedBy: 'John Smith',
    size: '2.4 MB',
    version: 1,
    tags: ['passport', 'identity', 'kyc'],
  },
  {
    id: 'doc2',
    name: 'Company_Registration_TechCorp.pdf',
    type: 'Business Document',
    category: 'Business',
    applicantId: 'APP-82345',
    applicantName: 'John Smith',
    status: 'verified',
    uploadedAt: '2024-11-30T10:26:00Z',
    uploadedBy: 'John Smith',
    size: '1.8 MB',
    version: 1,
    tags: ['registration', 'business'],
  },
  {
    id: 'doc3',
    name: 'Bank_Statement_Q4_2024.pdf',
    type: 'Financial Document',
    category: 'Financial',
    applicantId: 'APP-82345',
    applicantName: 'John Smith',
    status: 'pending',
    uploadedAt: '2024-11-30T10:27:00Z',
    uploadedBy: 'John Smith',
    size: '3.2 MB',
    version: 1,
    tags: ['bank-statement', 'financial'],
  },
  {
    id: 'doc4',
    name: 'Passport_Jane_Doe.pdf',
    type: 'Identity Document',
    category: 'KYC',
    applicantId: 'APP-82344',
    applicantName: 'Jane Doe',
    status: 'flagged',
    uploadedAt: '2024-11-30T09:15:00Z',
    uploadedBy: 'Jane Doe',
    size: '2.1 MB',
    version: 1,
    tags: ['passport', 'identity', 'kyc'],
  },
  {
    id: 'doc5',
    name: 'Certificate_of_Good_Standing.pdf',
    type: 'Business Document',
    category: 'Business',
    applicantId: 'APP-82343',
    applicantName: 'Michael Chen',
    status: 'verified',
    uploadedAt: '2024-11-29T14:20:00Z',
    uploadedBy: 'Michael Chen',
    size: '1.5 MB',
    version: 1,
    tags: ['certificate', 'business'],
  },
];

const statusMap: Record<Document['status'], { label: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  verified: { label: 'Verified', type: 'success' },
  pending: { label: 'Pending', type: 'pending' },
  flagged: { label: 'Flagged', type: 'error' },
  expired: { label: 'Expired', type: 'warning' },
};

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<Document['status'] | 'all'>('all');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Filter[]>([]);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);

  // Get unique types and categories
  const documentTypes = useMemo(() => {
    const types = new Set(mockDocuments.map((doc) => doc.type));
    return Array.from(types);
  }, []);

  const documentCategories = useMemo(() => {
    const categories = new Set(mockDocuments.map((doc) => doc.category));
    return Array.from(categories);
  }, []);

  // Apply filters
  const filteredDocuments = useMemo(() => {
    return mockDocuments.filter((doc) => {
      const matchesSearch =
        searchQuery === '' ||
        doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.applicantName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.applicantId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesType = typeFilter === 'all' || doc.type === typeFilter;
      const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;

      return matchesSearch && matchesType && matchesCategory && matchesStatus;
    });
  }, [searchQuery, typeFilter, categoryFilter, statusFilter]);

  // Update filters display
  useMemo(() => {
    const newFilters: Filter[] = [];
    if (typeFilter !== 'all') {
      newFilters.push({
        id: 'type',
        label: 'Type',
        value: typeFilter,
      });
    }
    if (categoryFilter !== 'all') {
      newFilters.push({
        id: 'category',
        label: 'Category',
        value: categoryFilter,
      });
    }
    if (statusFilter !== 'all') {
      newFilters.push({
        id: 'status',
        label: 'Status',
        value: statusMap[statusFilter].label,
      });
    }
    setFilters(newFilters);
  }, [typeFilter, categoryFilter, statusFilter]);

  const handleRemoveFilter = (id: string) => {
    if (id === 'type') {
      setTypeFilter('all');
    } else if (id === 'category') {
      setCategoryFilter('all');
    } else if (id === 'status') {
      setStatusFilter('all');
    }
  };

  const handleClearAllFilters = () => {
    setTypeFilter('all');
    setCategoryFilter('all');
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
      setSelectedRows(new Set(filteredDocuments.map((doc) => doc.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleRowClick = (doc: Document) => {
    setPreviewDocument(doc);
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

  const columns: Column<Document>[] = [
    {
      key: 'name',
      label: 'Document Name',
      render: (item) => (
        <div>
          <p className="text-text-primary font-medium">{item.name}</p>
          {item.applicantName && (
            <p className="text-text-secondary text-xs">{item.applicantName} ({item.applicantId})</p>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (item) => <span className="text-text-primary">{item.type}</span>,
    },
    {
      key: 'category',
      label: 'Category',
      render: (item) => <span className="text-text-primary">{item.category}</span>,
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
      key: 'size',
      label: 'Size',
      render: (item) => <span className="text-text-secondary text-sm">{item.size}</span>,
    },
    {
      key: 'uploadedAt',
      label: 'Uploaded',
      render: (item) => (
        <span className="text-text-secondary text-sm">{formatDate(item.uploadedAt)}</span>
      ),
    },
    {
      key: 'tags',
      label: 'Tags',
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          {item.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded text-xs bg-primary/20 text-primary"
            >
              {tag}
            </span>
          ))}
          {item.tags.length > 2 && (
            <span className="text-text-secondary text-xs">+{item.tags.length - 2}</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">Documents Management</h2>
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
                placeholder="Search documents, applicants, tags..."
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
                <span className="material-symbols-outlined text-lg">download</span>
                <span>Download Selected</span>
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
            <label className="text-text-secondary text-sm font-medium">Type:</label>
            <select
              className="px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              {documentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-text-secondary text-sm font-medium">Category:</label>
            <select
              className="px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {documentCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-text-secondary text-sm font-medium">Status:</label>
            <select
              className="px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as Document['status'] | 'all')}
            >
              <option value="all">All Status</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="flagged">Flagged</option>
              <option value="expired">Expired</option>
            </select>
          </div>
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
            <p className="text-text-secondary text-sm font-medium mb-1">Total Documents</p>
            <p className="text-text-primary text-2xl font-bold">{mockDocuments.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Verified</p>
            <p className="text-primary text-2xl font-bold">
              {mockDocuments.filter((d) => d.status === 'verified').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Pending</p>
            <p className="text-text-primary text-2xl font-bold">
              {mockDocuments.filter((d) => d.status === 'pending').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-text-secondary text-sm font-medium mb-1">Flagged</p>
            <p className="text-red-500 text-2xl font-bold">
              {mockDocuments.filter((d) => d.status === 'flagged').length}
            </p>
          </Card>
        </div>

        {/* Data Table */}
        <Card className="p-0">
          <DataTable
            data={filteredDocuments}
            columns={columns}
            onRowClick={handleRowClick}
            selectable
            selectedRows={selectedRows}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            getRowId={(item) => item.id}
            emptyMessage="No documents found"
          />
        </Card>

        {/* Document Preview Modal */}
        {previewDocument && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setPreviewDocument(null)}
          >
            <Card
              className="max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-text-primary text-xl font-bold">{previewDocument.name}</h3>
                  <p className="text-text-secondary text-sm mt-1">
                    {previewDocument.type} • {previewDocument.category}
                  </p>
                </div>
                <button
                  onClick={() => setPreviewDocument(null)}
                  className="flex items-center justify-center size-10 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Status</p>
                    <StatusBadge
                      status={statusMap[previewDocument.status].type}
                      label={statusMap[previewDocument.status].label}
                    />
                  </div>
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Size</p>
                    <p className="text-text-primary">{previewDocument.size}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Uploaded By</p>
                    <p className="text-text-primary">{previewDocument.uploadedBy}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">Uploaded At</p>
                    <p className="text-text-primary">{formatDate(previewDocument.uploadedAt)}</p>
                  </div>
                </div>

                {previewDocument.tags.length > 0 && (
                  <div>
                    <p className="text-text-secondary text-sm font-medium mb-2">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {previewDocument.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-lg text-sm bg-primary/20 text-primary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Document Preview Area */}
                <div className="border border-border-dark rounded-lg p-8 bg-card-dark min-h-[400px] flex items-center justify-center">
                  <div className="text-center">
                    <span className="material-symbols-outlined text-text-secondary text-6xl mb-4">
                      description
                    </span>
                    <p className="text-text-secondary">Document preview would be displayed here</p>
                    <p className="text-text-secondary text-sm mt-2">
                      In production, this would show the actual document content
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-border-dark">
                <button
                  onClick={() => setPreviewDocument(null)}
                  className="px-4 py-2 rounded-lg bg-card-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium"
                >
                  Close
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium">
                  <span className="material-symbols-outlined text-lg">download</span>
                  <span>Download</span>
                </button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
