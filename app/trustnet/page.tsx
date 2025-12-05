'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { NetworkTopology, NetworkNode, NetworkEdge } from '@/components/trustnet/NetworkTopology';
import { NodeDetailsPanel } from '@/components/trustnet/NodeDetailsPanel';
import { EdgeDetailsPanel } from '@/components/trustnet/EdgeDetailsPanel';
import { NetworkLegend } from '@/components/trustnet/NetworkLegend';

export default function TrustNetDashboardPage() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'inactive' | 'potential'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<NetworkEdge | null>(null);

  const filters = [
    { id: 'all' as const, label: 'All Connections', icon: 'select_all' },
    { id: 'active' as const, label: 'Active', icon: 'check_circle' },
    { id: 'inactive' as const, label: 'Inactive', icon: 'pause_circle' },
    { id: 'potential' as const, label: 'Potential', icon: 'schedule' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#06B6D4]/20 px-8 py-4 bg-gradient-to-r from-[#0F1B2E]/80 to-[#0A0F1F]/80 backdrop-blur-sm">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1 className="text-[#06B6D4] text-3xl font-bold leading-tight tracking-tight" style={{ width: '100%', minWidth: '0' }}>
              TrustNet Hub
            </h1>
          </div>
          <p className="text-text-secondary text-base font-normal leading-normal" style={{ width: '100%', minWidth: '0' }}>
            Your Verified Business Network at a glance.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Search Box */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-lg">
              search
            </span>
            <input
              className="w-64 rounded-lg border border-white/10 bg-card-dark py-2 pl-10 pr-4 text-sm text-text-primary placeholder-text-secondary focus:border-[#06B6D4] focus:ring-[#06B6D4] focus:outline-none"
              placeholder="Search network..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {/* Notifications Button */}
          <button className="relative rounded-lg border border-[#06B6D4]/30 p-0 text-text-secondary hover:bg-[#06B6D4]/10 hover:text-[#06B6D4] hover:border-[#06B6D4]/50 transition-colors">
            <div className="w-10 h-10 flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">notifications</span>
            </div>
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[20px] h-[20px] px-1.5 bg-[#06B6D4] text-background-dark text-[11px] font-bold rounded-full z-10 shadow-lg shadow-[#06B6D4]/30 border-2 border-background-dark">
              3
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="w-full mx-auto" style={{ maxWidth: '1024px' }}>
          {/* Value Stats Cards */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-8">
            {/* Network Health Score */}
            <Card className="flex flex-col gap-2 p-6 border-[#06B6D4]/10 hover:border-[#06B6D4]/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#06B6D4] text-xl">health_and_safety</span>
                <p className="text-text-primary text-base font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                  Network Health Score
                </p>
              </div>
              <p className="text-text-primary text-4xl font-bold tracking-tight">98%</p>
              <p className="text-[#06B6D4] text-sm font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                +1.2% this month
              </p>
            </Card>

            {/* Active Connections */}
            <Card className="flex flex-col gap-2 p-6 border-[#06B6D4]/10 hover:border-[#06B6D4]/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#06B6D4] text-xl">link</span>
                <p className="text-text-primary text-base font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                  Active Connections
                </p>
              </div>
              <p className="text-text-primary text-4xl font-bold tracking-tight">142</p>
              <p className="text-[#06B6D4] text-sm font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                +5 new partners
              </p>
            </Card>

            {/* Trust Savings */}
            <Card className="flex flex-col gap-2 p-6 border-[#06B6D4]/10 hover:border-[#06B6D4]/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#06B6D4] text-xl">savings</span>
                <p className="text-text-primary text-base font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                  Trust Savings (YTD)
                </p>
              </div>
              <p className="text-text-primary text-4xl font-bold tracking-tight">$1.2M</p>
              <p className="text-[#06B6D4] text-sm font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                +$50k vs last year
              </p>
            </Card>
          </section>

          {/* Network Graph and Metrics */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Network Topology - Left Column (2/3 width) */}
            <Card className="p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-text-primary text-xl font-bold leading-tight" style={{ width: '100%', minWidth: '0' }}>
                  Network Topology
                </h2>
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap gap-3 mb-6">
                {filters.map((filter) => {
                  const isActive = selectedFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      onClick={() => setSelectedFilter(filter.id)}
                      className={`flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg pl-3 pr-4 transition-colors ${
                        isActive
                          ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                          : 'bg-card-dark text-text-secondary hover:bg-[#06B6D4]/10 hover:text-text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-base">
                        {filter.icon}
                      </span>
                      <p className="text-sm font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                        {filter.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Interactive Graph */}
              <NetworkTopology
                filter={selectedFilter}
                searchQuery={searchQuery}
                onNodeClick={(node) => setSelectedNode(node)}
                onEdgeClick={(edge) => setSelectedEdge(edge)}
              />
            </Card>

            {/* Metric Cards and Legend - Right Column (1/3 width) */}
            <div className="flex flex-col gap-6">
              {/* Network Legend */}
              <NetworkLegend />
              {/* Verified Data Packages */}
              <Card className="flex items-start gap-4 p-4 border-[#06B6D4]/10 hover:border-[#06B6D4]/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                <div className="w-10 h-10 rounded-md bg-[#06B6D4]/20 flex items-center justify-center text-[#06B6D4] flex-shrink-0">
                  <span className="material-symbols-outlined text-xl">verified_user</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-secondary text-sm font-medium" style={{ width: '100%', minWidth: '0' }}>
                    Verified Data Packages
                  </p>
                  <p className="text-text-primary text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>1,204</p>
                </div>
              </Card>

              {/* Active Sharing Agreements */}
              <Card className="flex items-start gap-4 p-4 border-[#06B6D4]/10 hover:border-[#06B6D4]/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                <div className="w-10 h-10 rounded-md bg-[#06B6D4]/20 flex items-center justify-center text-[#06B6D4] flex-shrink-0">
                  <span className="material-symbols-outlined text-xl">handshake</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-secondary text-sm font-medium" style={{ width: '100%', minWidth: '0' }}>
                    Active Sharing Agreements
                  </p>
                  <p className="text-text-primary text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>89</p>
                </div>
              </Card>

              {/* Instant Onboardings */}
              <Card className="flex items-start gap-4 p-4 border-[#06B6D4]/10 hover:border-[#06B6D4]/30 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                <div className="w-10 h-10 rounded-md bg-[#06B6D4]/20 flex items-center justify-center text-[#06B6D4] flex-shrink-0">
                  <span className="material-symbols-outlined text-xl">rocket_launch</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-secondary text-sm font-medium" style={{ width: '100%', minWidth: '0' }}>
                    Instant Onboardings (Qtr)
                  </p>
                  <p className="text-text-primary text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>23</p>
                </div>
              </Card>

              {/* Compliance Alerts */}
              <Card className="flex items-start gap-4 p-4 border-[#D9534F]/50 bg-[#D9534F]/10">
                <div className="w-10 h-10 rounded-md bg-[#D9534F]/20 flex items-center justify-center text-[#D9534F] flex-shrink-0">
                  <span className="material-symbols-outlined text-xl">error</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-secondary text-sm font-medium" style={{ width: '100%', minWidth: '0' }}>
                    Compliance Alerts
                  </p>
                  <p className="text-[#D9534F] text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>2</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Node Details Panel */}
      {selectedNode && (
        <NodeDetailsPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
      )}

      {/* Edge Details Panel */}
      {selectedEdge && (
        <EdgeDetailsPanel
          edge={selectedEdge}
          onClose={() => setSelectedEdge(null)}
          sourceNodeName={selectedEdge.source}
          targetNodeName={selectedEdge.target}
        />
      )}
    </div>
  );
}
