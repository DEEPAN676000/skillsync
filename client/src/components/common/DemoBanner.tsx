import React from 'react';

export const DemoBanner: React.FC = () => {
  return (
    <div
      role="banner"
      aria-label="Demonstration mode notice"
      className="w-full bg-[#111111] border-b border-[#E5E5E5] text-[#FFFFFF] px-4 py-1 text-center font-mono text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 z-50"
    >
      <span className="inline-block w-1.5 h-1.5 bg-[#D7FF38]" aria-hidden="true" />
      <span>DEMO_MODE // MOCK FRONTEND ENVIRONMENT — NO REAL PAYMENTS OR ID DATA USED</span>
    </div>
  );
};
