import React from 'react';
import { Info } from 'lucide-react';

export const DemoBanner: React.FC = () => {
  return (
    <div
      role="banner"
      aria-label="Demonstration mode notice"
      className="w-full bg-mustard border-b-2 border-ink text-ink px-4 py-1.5 text-center font-mono text-[11px] sm:text-xs font-bold tracking-wide flex items-center justify-center gap-2 z-50"
    >
      <Info className="w-3.5 h-3.5 text-burgundy shrink-0" />
      <span>Demo Mode – no real data is used</span>
    </div>
  );
};
