import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  roleTheme?: 'learner' | 'teacher' | 'neutral';
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  roleTheme = 'neutral',
  className = '',
}) => {
  const activeBg =
    roleTheme === 'learner'
      ? 'bg-[#2F5D46] text-softwhite border-ink shadow-brutal-sm'
      : roleTheme === 'teacher'
      ? 'bg-terracotta text-softwhite border-ink shadow-brutal-sm'
      : 'bg-burgundy text-softwhite border-ink shadow-brutal-sm';

  return (
    <div
      role="tablist"
      className={`flex flex-wrap items-center gap-2 ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl font-mono text-xs font-bold uppercase tracking-wider border-2 transition ${
              isActive
                ? activeBg
                : 'bg-softwhite text-ink border-ink/30 hover:border-ink hover:bg-cream-dark'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] border ${
                  isActive
                    ? 'bg-softwhite text-ink border-ink'
                    : 'bg-cream text-ink border-ink/30'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
