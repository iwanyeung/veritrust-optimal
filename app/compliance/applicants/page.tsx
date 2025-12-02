'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import ApplicantCard from '@/components/ApplicantCard';
import { mockApplicants } from '@/lib/mockData';
import { CorporateApplicant, RiskLevel, Status } from '@/lib/types';

type StatusFilter = Status | 'All';
type RiskFilter = RiskLevel | 'All';

export default function ApplicantsManagementPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  // Filter applicants based on search, status, and risk level
  const filteredApplicants = useMemo(() => {
    return mockApplicants.filter((applicant) => {
      const matchesSearch =
        searchQuery === '' ||
        applicant.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        applicant.companyId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'All' || applicant.status === statusFilter;

      const matchesRisk =
        riskFilter === 'All' || applicant.riskLevel === riskFilter;

      return matchesSearch && matchesStatus && matchesRisk;
    });
  }, [searchQuery, statusFilter, riskFilter]);

  // Calculate statistics
  const statistics = useMemo(() => {
    const total = mockApplicants.length;
    const byStatus: Record<Status, number> = {
      'KYC Pending': 0,
      'In Review': 0,
      'Approved': 0,
      'Rejected': 0,
      'Data Collection': 0,
    };
    const byRiskLevel: Record<RiskLevel, number> = {
      Low: 0,
      Medium: 0,
      High: 0,
    };

    mockApplicants.forEach((applicant) => {
      byStatus[applicant.status]++;
      byRiskLevel[applicant.riskLevel]++;
    });

    return { total, byStatus, byRiskLevel };
  }, []);

  const handleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredApplicants.map((a) => a.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleReview = (id: string) => {
    router.push(`/compliance/applicants/${id}`);
  };

  const handleBulkApprove = () => {
    console.log('Approve selected:', Array.from(selectedIds));
    // TODO: Implement bulk approve
    setSelectedIds(new Set());
  };

  const handleBulkReject = () => {
    console.log('Reject selected:', Array.from(selectedIds));
    // TODO: Implement bulk reject
    setSelectedIds(new Set());
  };

  const handleBulkAssign = () => {
    console.log('Assign selected:', Array.from(selectedIds));
    // TODO: Implement bulk assign
  };

  const handleRequestInfo = () => {
    console.log('Request info for selected:', Array.from(selectedIds));
    // TODO: Implement request info
  };

  const clearAllFilters = () => {
    setStatusFilter('All');
    setRiskFilter('All');
    setSearchQuery('');
  };

  const removeStatusFilter = () => {
    setStatusFilter('All');
  };

  const removeRiskFilter = () => {
    setRiskFilter('All');
  };

  const allSelected = filteredApplicants.length > 0 && selectedIds.size === filteredApplicants.length;

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">
          Applicants Management
        </h2>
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
                placeholder="Search by Company Name, ID..."
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </label>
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
      {/* Statistics Counter */}
      <div className="mb-6 flex flex-wrap items-center gap-4 p-4 rounded-lg border border-white/20 bg-[#10172B]">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white/80">Total:</span>
          <span className="text-xl font-bold text-white">{statistics.total}</span>
        </div>
        <div className="h-6 w-px bg-white/20"></div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-white/80">Status:</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-sm text-yellow-400 font-medium">
                Pending <span className="font-bold text-yellow-300 text-base">{statistics.byStatus['KYC Pending']}</span>
              </span>
              <span className="text-sm text-blue-400 font-medium">
                Review <span className="font-bold text-blue-300 text-base">{statistics.byStatus['In Review']}</span>
              </span>
              <span className="text-sm text-green-400 font-medium">
                Approved <span className="font-bold text-green-300 text-base">{statistics.byStatus['Approved']}</span>
              </span>
              <span className="text-sm text-red-400 font-medium">
                Rejected <span className="font-bold text-red-300 text-base">{statistics.byStatus['Rejected']}</span>
              </span>
              <span className="text-sm text-purple-400 font-medium">
                Data <span className="font-bold text-purple-300 text-base">{statistics.byStatus['Data Collection']}</span>
              </span>
            </div>
          </div>
        </div>
        <div className="h-6 w-px bg-white/20"></div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white/80">Risk:</span>
          <div className="flex items-center gap-x-4 gap-y-1">
            <span className="text-sm text-green-400 font-medium">
              Low <span className="font-bold text-green-300 text-base">{statistics.byRiskLevel.Low}</span>
            </span>
            <span className="text-sm text-orange-400 font-medium">
              Medium <span className="font-bold text-orange-300 text-base">{statistics.byRiskLevel.Medium}</span>
            </span>
            <span className="text-sm text-red-400 font-medium">
              High <span className="font-bold text-red-300 text-base">{statistics.byRiskLevel.High}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="flex h-9 items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#10172B] px-3 text-sm font-medium text-white/80 hover:bg-white/5"
            onClick={() => setShowFilters(!showFilters)}
          >
            <span className="material-symbols-outlined text-lg">filter_list</span>
            <span>Filters</span>
          </button>
          <div className="h-6 w-px bg-white/10"></div>

          {/* Filter Tags */}
          {riskFilter !== 'All' && (
            <div className="group flex cursor-pointer items-center gap-2 rounded-lg border border-primary bg-primary/20 py-1.5 pl-3 pr-2 text-primary transition-colors hover:bg-primary/30">
              <span className="text-sm font-medium">Risk Level: {riskFilter}</span>
              <span
                className="material-symbols-outlined text-lg transition-transform group-hover:rotate-90"
                onClick={removeRiskFilter}
              >
                close
              </span>
            </div>
          )}

          {statusFilter !== 'All' && (
            <div className="group flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-transparent py-1.5 pl-3 pr-2 text-white/80 transition-colors hover:border-white/40 hover:bg-white/5">
              <span className="text-sm font-medium">Stage: {statusFilter}</span>
              <span
                className="material-symbols-outlined text-lg transition-transform group-hover:rotate-90"
                onClick={removeStatusFilter}
              >
                close
              </span>
            </div>
          )}

          <button className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white">
            <span className="material-symbols-outlined text-lg">bookmark_add</span>
            <span>Save Filters</span>
          </button>
        </div>

        <button
          className="flex h-9 items-center justify-center gap-2 rounded-lg bg-white/10 px-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/20"
          onClick={clearAllFilters}
        >
          <span>Clear All Filters</span>
        </button>
      </div>

      {/* Filter Dropdown */}
      {showFilters && (
        <div className="mb-6 rounded-lg border border-white/10 bg-[#10172B] p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Status Filter */}
            <div>
              <label className="mb-2 block text-sm font-medium text-white/80">
                Status
              </label>
              <div className="flex flex-wrap gap-2">
                {(['All', 'KYC Pending', 'In Review', 'Approved', 'Rejected'] as const).map(
                  (status) => (
                    <button
                      key={status}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                        statusFilter === status
                          ? 'bg-primary text-[#0A0F1F]'
                          : 'bg-white/5 text-white/80 hover:bg-white/10'
                      }`}
                      onClick={() => setStatusFilter(status)}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Risk Level Filter */}
            <div>
              <label className="mb-2 block text-sm font-medium text-white/80">
                Risk Level
              </label>
              <div className="flex flex-wrap gap-2">
                {(['All', 'Low', 'Medium', 'High'] as const).map((risk) => (
                  <button
                    key={risk}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      riskFilter === risk
                        ? 'bg-primary text-[#0A0F1F]'
                        : 'bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                    onClick={() => setRiskFilter(risk)}
                  >
                    {risk}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Select All */}
      <div className="mb-6 flex items-center gap-3">
        <input
          className="size-5 cursor-pointer rounded border-white/20 bg-white/5 text-primary focus:ring-primary focus:ring-offset-background-dark"
          id="select-all"
          type="checkbox"
          checked={allSelected}
          onChange={(e) => handleSelectAll(e.target.checked)}
        />
        <label className="text-sm font-medium text-white/80" htmlFor="select-all">
          Select All
        </label>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {filteredApplicants.map((applicant) => (
          <ApplicantCard
            key={applicant.id}
            applicant={applicant}
            isSelected={selectedIds.has(applicant.id)}
            onSelect={handleSelect}
            onReview={handleReview}
          />
        ))}
      </div>
      </div>

      {/* Bottom Action Bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-10 flex w-full justify-center px-4 transition-transform duration-300 sm:left-64 sm:w-auto sm:px-0">
          <div className="mx-auto mb-6 flex items-center gap-6 rounded-xl border border-white/10 bg-black/20 p-4 shadow-2xl shadow-black/40 backdrop-blur-lg">
            <p className="text-sm font-medium text-white/80">
              <span className="font-bold text-white">
                {selectedIds.size} Applicant{selectedIds.size > 1 ? 's' : ''} Selected
              </span>
            </p>
            <div className="h-6 w-px bg-white/10"></div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-background-dark transition-colors hover:bg-green-300"
                onClick={handleBulkApprove}
              >
                <span className="material-symbols-outlined text-base">check_circle</span>
                Approve Selected
              </button>
              <button
                className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10"
                onClick={handleBulkReject}
              >
                <span className="material-symbols-outlined text-base">cancel</span>
                Reject Selected
              </button>
              <button
                className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10"
                onClick={handleBulkAssign}
              >
                <span className="material-symbols-outlined text-base">assignment_ind</span>
                Assign Selected
              </button>
              <button
                className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/10"
                onClick={handleRequestInfo}
              >
                <span className="material-symbols-outlined text-base">help</span>
                Request Info
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
