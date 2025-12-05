'use client';

import { NetworkEdge } from './NetworkTopology';
import { Card } from '@/components/shared/Card';

interface EdgeDetailsPanelProps {
  edge: NetworkEdge | null;
  onClose: () => void;
  sourceNodeName?: string;
  targetNodeName?: string;
}

export function EdgeDetailsPanel({ edge, onClose, sourceNodeName, targetNodeName }: EdgeDetailsPanelProps) {
  if (!edge) return null;

  const getStatusColor = (status: NetworkEdge['status']) => {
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

  const statusColor = getStatusColor(edge.status);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <Card className="bg-card-dark border border-[#06B6D4]/20 rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#06B6D4]/20">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center border-2"
              style={{
                borderColor: statusColor,
                backgroundColor: `${statusColor}20`,
              }}
            >
              <span className="material-symbols-outlined text-[#06B6D4] text-xl">link</span>
            </div>
            <div>
              <h3 className="text-text-primary text-lg font-bold" style={{ width: '100%', minWidth: '0' }}>
                Connection Details
              </h3>
              <p className="text-text-secondary text-sm" style={{ width: '100%', minWidth: '0' }}>
                {sourceNodeName || edge.source} → {targetNodeName || edge.target}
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
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Status Badge */}
          <div className="flex items-center gap-2">
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: `${statusColor}20`,
                color: statusColor,
              }}
            >
              {edge.status === 'active' ? 'Active' : edge.status === 'inactive' ? 'Inactive' : 'Potential'}
            </span>
          </div>

          {/* Edge Information */}
          <div className="space-y-3">
            <div>
              <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Connection ID</p>
              <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                {edge.id}
              </p>
            </div>

            <div>
              <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Source</p>
              <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                {sourceNodeName || edge.source}
              </p>
            </div>

            <div>
              <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Target</p>
              <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                {targetNodeName || edge.target}
              </p>
            </div>

            {edge.data?.agreementType && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Agreement Type</p>
                <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                  {edge.data.agreementType}
                </p>
              </div>
            )}

            {edge.data?.dataFlow && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Data Flow</p>
                <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                  {edge.data.dataFlow}
                </p>
              </div>
            )}

            {edge.data?.establishedDate && (
              <div>
                <p className="text-text-secondary text-xs font-medium mb-1 uppercase tracking-wide">Established Date</p>
                <p className="text-text-primary text-sm" style={{ width: '100%', minWidth: '0' }}>
                  {edge.data.establishedDate}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-[#06B6D4]/20">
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

