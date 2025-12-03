'use client';

import { useState, useRef } from 'react';
import { clsx } from 'clsx';

export interface AdverseMediaUpdate {
  id: string;
  source: string;
  sourceColor: string;
  message: string;
  severity?: 'high' | 'medium' | 'low';
  isNew?: boolean;
}

interface AdverseMediaTickerProps {
  updates: AdverseMediaUpdate[];
  lastSync?: string;
  onItemClick?: (update: AdverseMediaUpdate) => void;
}

export function AdverseMediaTicker({ updates, lastSync, onItemClick }: AdverseMediaTickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const tickerRef = useRef<HTMLDivElement>(null);

  const filteredUpdates = updates.filter((update) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      update.source.toLowerCase().includes(query) ||
      update.message.toLowerCase().includes(query)
    );
  });

  const highlightedUpdates = filteredUpdates.map((update) => ({
    ...update,
    highlight: searchQuery
      ? update.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
        update.message.toLowerCase().includes(searchQuery.toLowerCase())
      : true,
  }));

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'high':
        return 'text-red-400';
      case 'medium':
        return 'text-orange-400';
      default:
        return 'text-yellow-400';
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="w-full bg-background-dark/50 rounded-lg p-2 border border-border-dark relative">
        <div className="flex items-center gap-2">
          <div className="overflow-hidden relative h-6 group flex-1">
            <div className="absolute inset-0 bg-gradient-to-r from-background-dark/50 via-transparent to-background-dark/50 z-10 pointer-events-none"></div>
            <div
              ref={tickerRef}
              className={clsx(
                'flex items-center gap-8 text-sm whitespace-nowrap',
                !isPaused && 'animate-ticker'
              )}
              style={{
                animation: isPaused ? 'none' : 'ticker 30s linear infinite',
              }}
            >
              {highlightedUpdates.map((update, index) => (
                <div key={`${update.id}-${index}`}>
                  <div
                    className={clsx(
                      'ticker-item flex items-center gap-2 cursor-pointer hover:underline',
                      searchQuery && update.highlight && 'highlight'
                    )}
                    onClick={() => onItemClick?.(update)}
                  >
                    {update.isNew && (
                      <span className="font-bold text-primary animate-flash">NEW</span>
                    )}
                    {update.severity && (
                      <span className={clsx('font-bold text-xs', getSeverityColor(update.severity))}>
                        {update.severity.toUpperCase()}
                      </span>
                    )}
                    <span className={clsx('font-medium', update.sourceColor)}>
                      {update.source}
                    </span>
                    <p className="text-text-primary">{update.message}</p>
                  </div>
                  {index < highlightedUpdates.length - 1 && (
                    <div className="w-px h-4 bg-border-dark mx-4"></div>
                  )}
                </div>
              ))}
              {/* Duplicate for seamless loop */}
              {highlightedUpdates.map((update, index) => (
                <div key={`${update.id}-dup-${index}`}>
                  <div className="w-px h-4 bg-border-dark mx-4"></div>
                  <div
                    className={clsx(
                      'ticker-item flex items-center gap-2 cursor-pointer hover:underline',
                      searchQuery && update.highlight && 'highlight'
                    )}
                    onClick={() => onItemClick?.(update)}
                  >
                    {update.isNew && (
                      <span className="font-bold text-primary animate-flash">NEW</span>
                    )}
                    {update.severity && (
                      <span className={clsx('font-bold text-xs', getSeverityColor(update.severity))}>
                        {update.severity.toUpperCase()}
                      </span>
                    )}
                    <span className={clsx('font-medium', update.sourceColor)}>
                      {update.source}
                    </span>
                    <p className="text-text-primary">{update.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative group">
            <button
              className="text-text-secondary hover:text-text-primary transition-colors"
              onClick={() => setIsPaused(!isPaused)}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-card-dark border border-border-dark rounded-lg p-2 opacity-0 group-focus-within:opacity-100 invisible group-focus-within:visible transition-opacity z-20">
              <input
                className="ticker-search-input form-input w-full text-xs bg-background-dark border-border-dark rounded-md text-text-primary placeholder:text-text-secondary focus:ring-primary/50"
                placeholder="Search media..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={(e) => e.stopPropagation()}
              />
            </div>
          </div>
        </div>
      </div>

      {lastSync && (
        <div className="flex justify-between text-sm border-t border-border-dark pt-4">
          <span className="text-text-secondary">Last Sync</span>
          <span className="text-text-primary font-medium">{lastSync}</span>
        </div>
      )}
    </div>
  );
}

