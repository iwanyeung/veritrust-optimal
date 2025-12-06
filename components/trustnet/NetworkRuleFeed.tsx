'use client';

import { useState, useEffect, useRef } from 'react';
import { clsx } from 'clsx';

export interface NetworkRule {
  id: string;
  category: 'regulatory' | 'tax' | 'policy' | 'screening';
  title: string;
  description: string;
  timestamp: string;
  source?: string;
}

interface NetworkRuleFeedProps {
  rules: NetworkRule[];
  onFilter?: (category: string) => void;
  onRuleClick?: (rule: NetworkRule) => void;
}

const categoryConfig = {
  regulatory: {
    icon: 'account_balance',
    bg: 'bg-[#06B6D4]/20',
    text: 'text-[#06B6D4]',
    label: 'Regulatory',
  },
  tax: {
    icon: 'receipt_long',
    bg: 'bg-status-green/20',
    text: 'text-status-green',
    label: 'Tax',
  },
  policy: {
    icon: 'policy',
    bg: 'bg-status-orange/20',
    text: 'text-status-orange',
    label: 'Policy',
  },
  screening: {
    icon: 'security',
    bg: 'bg-status-red/20',
    text: 'text-status-red',
    label: 'Screening',
  },
};

export function NetworkRuleFeed({
  rules,
  onFilter,
  onRuleClick,
}: NetworkRuleFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const categories = ['all', 'regulatory', 'tax', 'policy', 'screening'] as const;

  const filteredRules =
    selectedCategory === 'all'
      ? rules
      : rules.filter((rule) => rule.category === selectedCategory);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setShowFilterMenu(false);
    onFilter?.(category);
  };

  // 滚动轮播效果 - 只在 "All Categories" 时启用
  useEffect(() => {
    // 如果选择了特定类别，不启用轮播
    if (selectedCategory !== 'all') {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      // 重置滚动位置
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      return;
    }

    if (!scrollContainerRef.current || filteredRules.length === 0 || isPaused) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const container = scrollContainerRef.current;
    const itemHeight = 100; // 每个规则项的大概高度（包括间距）
    const singleListHeight = filteredRules.length * itemHeight;
    
    const scrollItem = () => {
      if (isPaused || !container || selectedCategory !== 'all') {
        return;
      }

      // 获取当前滚动位置
      const currentScroll = container.scrollTop;
      const visibleHeight = container.clientHeight;
      
      // 计算单个列表的高度
      // 当滚动到第一个列表的末尾附近时，无缝跳转到第二个列表的对应位置
      // 这样用户感觉不到重置
      if (currentScroll >= singleListHeight - visibleHeight / 2) {
        // 接近第一个列表末尾时，跳转到第二个列表的开始位置（减去一个偏移量以保持连续性）
        container.scrollTop = currentScroll - singleListHeight;
      } else {
        // 正常滚动
        container.scrollTop = currentScroll + 0.5; // 滚动速度
      }

      animationFrameRef.current = requestAnimationFrame(scrollItem);
    };

    animationFrameRef.current = requestAnimationFrame(scrollItem);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [filteredRules.length, isPaused, selectedCategory]);

  // 当筛选改变时重置滚动位置
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [selectedCategory]);

  return (
    <div>
      <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-text-primary" style={{ width: '100%', minWidth: '0' }}>
            Network Rule Feed
          </h2>
          <span
            className={clsx(
              'px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap',
              selectedCategory === 'all'
                ? 'bg-white/10 text-text-primary'
                : categoryConfig[selectedCategory as keyof typeof categoryConfig]
                  ? `${categoryConfig[selectedCategory as keyof typeof categoryConfig].bg} ${categoryConfig[selectedCategory as keyof typeof categoryConfig].text}`
                  : 'bg-white/10 text-text-primary'
            )}
          >
            {filteredRules.length}
          </span>
        </div>
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setShowFilterMenu(!showFilterMenu)}
            className="flex h-8 items-center gap-2 rounded bg-card-dark px-3 text-sm text-text-secondary transition-colors hover:bg-white/10 whitespace-nowrap"
          >
            <span>
              {selectedCategory === 'all'
                ? 'Filter by Category'
                : categoryConfig[selectedCategory as keyof typeof categoryConfig]?.label || 'Filter by Category'}
            </span>
            <span className="material-symbols-outlined text-xl">filter_list</span>
          </button>

          {showFilterMenu && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowFilterMenu(false)}
              />
              {/* Dropdown menu */}
              <div className="absolute right-0 z-20 mt-2 w-48 rounded-lg bg-card-dark border border-border-dark shadow-xl">
                <div className="p-2">
                  {categories.map((category) => {
                    const config =
                      category === 'all'
                        ? { label: 'All Categories', icon: 'select_all' }
                        : categoryConfig[category];
                    return (
                      <button
                        key={category}
                        onClick={() => handleCategorySelect(category)}
                        className={clsx(
                          'w-full flex items-center gap-2 rounded px-3 py-2 text-left text-sm transition-colors',
                          selectedCategory === category
                            ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                            : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                        )}
                      >
                        <span className="material-symbols-outlined text-lg">
                          {config.icon}
                        </span>
                        <span style={{ width: '100%', minWidth: '0' }}>
                          {config.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className={clsx(
          'relative',
          selectedCategory === 'all' ? 'overflow-hidden' : 'overflow-y-auto'
        )}
        style={{ maxHeight: '400px' }}
        onMouseEnter={() => {
          // 只在 "All Categories" 时启用悬停暂停
          if (selectedCategory === 'all') {
            setIsPaused(true);
          }
        }}
        onMouseLeave={() => {
          // 只在 "All Categories" 时恢复滚动
          if (selectedCategory === 'all') {
            setIsPaused(false);
          }
        }}
      >
        <div className="space-y-3">
          {filteredRules.length === 0 ? (
            <div className="rounded-lg bg-card-dark p-8 text-center">
              <span className="material-symbols-outlined text-text-secondary text-4xl mb-3 block">
                search_off
              </span>
              <p className="text-text-secondary">No rules found for the selected category</p>
            </div>
          ) : (
            <>
              {/* 渲染规则列表 */}
              {filteredRules.map((rule) => {
                const config = categoryConfig[rule.category];
                return (
                  <div
                    key={rule.id}
                    className="flex items-start gap-4 rounded-lg bg-card-dark p-4 transition-colors hover:bg-card-dark/80 cursor-pointer"
                    onClick={() => onRuleClick?.(rule)}
                  >
                    <div
                      className={clsx(
                        'mt-1 flex h-8 w-8 items-center justify-center rounded-full flex-shrink-0',
                        config.bg,
                        config.text
                      )}
                    >
                      <span className="material-symbols-outlined text-xl">
                        {config.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                        {rule.title}
                      </p>
                      <p className="text-xs text-text-secondary mt-1" style={{ width: '100%', minWidth: '0' }}>
                        {rule.description}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary" style={{ width: '100%', minWidth: '0' }}>
                        {rule.timestamp}
                        {rule.source && ` • ${rule.source}`}
                      </p>
                    </div>
                  </div>
                );
              })}
              {/* 无缝循环：只在 "All Categories" 时重复列表以实现无缝滚动 */}
              {selectedCategory === 'all' && filteredRules.map((rule, index) => {
                const config = categoryConfig[rule.category];
                return (
                  <div
                    key={`duplicate-${rule.id}-${index}`}
                    className="flex items-start gap-4 rounded-lg bg-card-dark p-4 transition-colors hover:bg-card-dark/80 cursor-pointer"
                    onClick={() => onRuleClick?.(rule)}
                  >
                    <div
                      className={clsx(
                        'mt-1 flex h-8 w-8 items-center justify-center rounded-full flex-shrink-0',
                        config.bg,
                        config.text
                      )}
                    >
                      <span className="material-symbols-outlined text-xl">
                        {config.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                        {rule.title}
                      </p>
                      <p className="text-xs text-text-secondary mt-1" style={{ width: '100%', minWidth: '0' }}>
                        {rule.description}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary" style={{ width: '100%', minWidth: '0' }}>
                        {rule.timestamp}
                        {rule.source && ` • ${rule.source}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
