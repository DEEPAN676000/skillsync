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
    roleTheme === 'teacher'
      ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]'
      : 'bg-[#111111] text-[#FFFFFF] border-[#111111]';

  return (
    <div role="tablist" className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-none font-mono text-[11px] font-bold uppercase tracking-wider border transition ${
              isActive
                ? activeBg
                : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111] hover:bg-[#F7F7F7]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`px-1.5 py-0.5 text-[10px] ${
                  isActive ? 'bg-[#D7FF38] text-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border border-[#E5E5E5]'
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
