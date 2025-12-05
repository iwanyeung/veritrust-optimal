'use client';

import { NetworkNode } from './NetworkTopology';
import { Card } from '@/components/shared/Card';
import { clsx } from 'clsx';

interface NodeDetailsPanelProps {
  node: NetworkNode | null;
  onClose: () => void;
}

export function NodeDetailsPanel({ node, onClose }: NodeDetailsPanelProps) {
  if (!node) return null;

  const getStatusColor = (status: NetworkNode['status']) => {
    switch (status) {
      case 'active':
        return '#06B6D4';
      case 'inactive':
        return '#0EA5E9';
      case 'potential':
        return '#6c757d';
      default:
        return '#06B6D4';
    }
  };

  const statusColor = getStatusColor(node.status);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <Card className="bg-card-dark border border-[#06B6D4]/20 rounded-xl shadow-2xl max-h-[80vh] overflow-hidden flex flex-col" style={{ maxWidth: '320px', width: 'auto' }}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#06B6D4]/20">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center border-2"
              style={{
                borderColor: statusColor,
                backgroundColor: `${statusColor}20`,
              }}
            >
              <span className="material-symbols-outlined text-[#06B6D4] text-xl">
                {node.type === 'center' ? 'hub' : node.type === 'tier1' ? 'account_tree' : 'group'}
              </span>
            </div>
            <div>
              <h3 className="text-text-primary text-lg font-bold" style={{ width: '100%', minWidth: '0' }}>
                {node.data?.organization || node.name}
              </h3>
              <p className="text-text-secondary text-sm" style={{ width: '100%', minWidth: '0' }}>
                {node.type === 'center' ? 'Central Hub' : node.type === 'tier1' ? 'Direct Partner' : 'Extended Network'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center size-8 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary hover:bg-[#06B6D4]/10 transition-colors flex-shrink-0"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Status Badge */}
          <div className="flex items-center gap-2">
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: `${statusColor}20`,
                color: statusColor,
              }}
            >
              {node.status === 'active' ? 'Active' : node.status === 'inactive' ? 'Inactive' : 'Potential'}
            </span>
          </div>

          {/* Node Information */}
          <div className="space-y-3">
            <div>
              <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Node ID</p>
              <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                {node.id}
              </p>
            </div>

            {node.data?.description && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Description</p>
                <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                  {node.data.description}
                </p>
              </div>
            )}

            {node.data?.connections !== undefined && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Connections</p>
                <p className="text-text-primary text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>
                  {node.data.connections}
                </p>
              </div>
            )}

            {node.data?.dataPackages !== undefined && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Data Packages</p>
                <p className="text-text-primary text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>
                  {node.data.dataPackages}
                </p>
              </div>
            )}

            {node.data?.agreements !== undefined && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Sharing Agreements</p>
                <p className="text-text-primary text-2xl font-bold" style={{ width: '100%', minWidth: '0' }}>
                  {node.data.agreements}
                </p>
              </div>
            )}

            {node.data?.lastUpdated && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Last Updated</p>
                <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                  {node.data.lastUpdated}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-[#06B6D4]/20">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium"
          >
            Close
          </button>
        </div>
      </Card>
    </div>
  );
}

