import React from 'react';

export const HandDrawnFlower: React.FC<{ className?: string; petalColor?: string }> = ({
  className = 'w-8 h-8',
  petalColor = '#C97860',
}) => (
  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
    <circle cx="32" cy="16" r="9" fill={petalColor} stroke="#292923" strokeWidth="2.2" />
    <circle cx="47" cy="27" r="9" fill={petalColor} stroke="#292923" strokeWidth="2.2" />
    <circle cx="41" cy="45" r="9" fill={petalColor} stroke="#292923" strokeWidth="2.2" />
    <circle cx="23" cy="45" r="9" fill={petalColor} stroke="#292923" strokeWidth="2.2" />
    <circle cx="17" cy="27" r="9" fill={petalColor} stroke="#292923" strokeWidth="2.2" />
    <circle cx="32" cy="32" r="8" fill="#D9B45B" stroke="#292923" strokeWidth="2.2" />
  </svg>
);

export const HandDrawnLeaf: React.FC<{ className?: string; fill?: string }> = ({
  className = 'w-7 h-7',
  fill = '#A8B99A',
}) => (
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
    <path
      d="M8 40 C10 18, 22 8, 40 8 C40 26, 30 38, 8 40 Z"
      fill={fill}
      stroke="#292923"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M8 40 Q 22 24, 40 8" stroke="#292923" strokeWidth="2" strokeLinecap="round" />
    <path d="M18 30 L 16 20 M25 23 L 33 24" stroke="#292923" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const HandDrawnStar: React.FC<{ className?: string; fill?: string }> = ({
  className = 'w-6 h-6',
  fill = '#D9B45B',
}) => (
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
    <path
      d="M24 4 L29 17 L43 19 L32 29 L35 43 L24 35 L13 43 L16 29 L5 19 L19 17 Z"
      fill={fill}
      stroke="#292923"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const HandDrawnUnderline: React.FC<{ className?: string }> = ({ className = 'w-40 h-5' }) => (
  <svg viewBox="0 0 200 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M4 16 Q 52 5, 100 14 T 196 10"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);

export const TornPaperDivider: React.FC<{
  fillTop?: string;
  fillBottom?: string;
  className?: string;
}> = ({ fillTop = '#F7F0E4', fillBottom = '#ECE2D0', className = '' }) => (
  <div className={`w-full overflow-hidden leading-none select-none pointer-events-none ${className}`} aria-hidden="true">
    <svg viewBox="0 0 1200 36" preserveAspectRatio="none" className="w-full h-6 sm:h-8 block">
      <rect width="1200" height="36" fill={fillTop} />
      <path
        d="M0,18 L45,28 L92,14 L145,26 L195,12 L255,27 L315,15 L370,29 L430,13 L490,26 L550,15 L610,28 L675,14 L735,27 L795,13 L855,28 L915,15 L975,26 L1035,14 L1095,27 L1155,15 L1200,22 L1200,36 L0,36 Z"
        fill={fillBottom}
      />
      <path
        d="M0,18 L45,28 L92,14 L145,26 L195,12 L255,27 L315,15 L370,29 L430,13 L490,26 L550,15 L610,28 L675,14 L735,27 L795,13 L855,28 L915,15 L975,26 L1035,14 L1095,27 L1155,15 L1200,22"
        stroke="#292923"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  </div>
);

export const WashiTape: React.FC<{
  variant?: 'mustard' | 'sage' | 'terracotta' | 'burgundy';
  className?: string;
}> = ({ variant = 'mustard', className = '' }) => {
  const bgMap: Record<string, string> = {
    mustard: 'bg-[#D9B45B]/85',
    sage: 'bg-[#A8B99A]/85',
    terracotta: 'bg-[#C97860]/85',
    burgundy: 'bg-[#773E46]/80',
  };
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none inline-block w-16 h-4 border-x border-dashed border-[#292923]/40 shadow-sm ${bgMap[variant]} ${className}`}
    />
  );
};
