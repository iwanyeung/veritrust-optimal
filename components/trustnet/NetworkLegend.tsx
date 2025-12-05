'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { clsx } from 'clsx';

export function NetworkLegend() {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <Card className="border-[#06B6D4]/10">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 hover:bg-[#06B6D4]/5 transition-colors rounded-lg"
      >
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#06B6D4] text-lg">info</span>
          <h3 className="text-text-primary text-sm font-semibold">Network Legend</h3>
        </div>
        <span
          className={clsx(
            'material-symbols-outlined text-text-secondary text-lg transition-transform',
            isExpanded && 'rotate-180'
          )}
        >
          expand_more
        </span>
      </button>

      {isExpanded && (
        <div className="px-3 pb-4 space-y-4">
          {/* Node Types */}
          <div>
            <p className="text-text-secondary text-xs font-semibold uppercase mb-2 tracking-wide">Node Types</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full border-2 border-[#06B6D4] bg-[#06B6D4]/20 flex-shrink-0"></div>
                <p className="text-text-primary text-xs">Your Organization</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border border-[#06B6D4] bg-card-dark flex-shrink-0"></div>
                <p className="text-text-primary text-xs">Direct Partner</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#06B6D4]/30 flex-shrink-0"></div>
                <p className="text-text-primary text-xs">Extended Network</p>
              </div>
            </div>
          </div>

          {/* Connection Status */}
          <div>
            <p className="text-text-secondary text-xs font-semibold uppercase mb-2 tracking-wide">Connection Status</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <div className="w-3 h-3 rounded-full bg-[#06B6D4] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[8px] text-background-dark">check_circle</span>
                  </div>
                  <svg className="w-12 h-3 flex-shrink-0" viewBox="0 0 48 6" preserveAspectRatio="none">
                    <defs>
                      <style>{`
                        @keyframes edge-dash {
                          0% {
                            stroke-dashoffset: 10;
                          }
                          100% {
                            stroke-dashoffset: 0;
                          }
                        }
                        .animated-edge {
                          stroke-dasharray: 5 5;
                          animation: edge-dash 1s linear infinite;
                        }
                      `}</style>
                    </defs>
                    <line 
                      x1="0" 
                      y1="3" 
                      x2="48" 
                      y2="3" 
                      stroke="#06B6D4" 
                      strokeWidth="3" 
                      className="animated-edge"
                    />
                    <polygon points="48,3 42,0 42,6" fill="#06B6D4" />
                  </svg>
                </div>
                <p className="text-text-primary text-xs">Active (Solid line, animated)</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <div className="w-3 h-3 rounded-full border border-[#0EA5E9] bg-transparent flex items-center justify-center">
                    <span className="material-symbols-outlined text-[8px] text-[#0EA5E9]">pause_circle</span>
                  </div>
                  <svg className="w-12 h-3 flex-shrink-0" viewBox="0 0 48 6" preserveAspectRatio="none">
                    <line x1="0" y1="3" x2="48" y2="3" stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="5 5" />
                    <polygon points="48,3 42,0 42,6" fill="#0EA5E9" />
                  </svg>
                </div>
                <p className="text-text-primary text-xs">Inactive (Dashed line)</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <div className="w-3 h-3 rounded-full bg-[#6c757d]/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[8px] text-[#6c757d]">schedule</span>
                  </div>
                  <svg className="w-12 h-3 flex-shrink-0" viewBox="0 0 48 6" preserveAspectRatio="none">
                    <line x1="0" y1="3" x2="48" y2="3" stroke="#6c757d" strokeWidth="2.5" />
                    <polygon points="48,3 42,0 42,6" fill="#6c757d" />
                  </svg>
                </div>
                <p className="text-text-primary text-xs">Potential (Gray line)</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

