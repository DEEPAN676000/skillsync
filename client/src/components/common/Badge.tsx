import React from 'react';
import { CheckCircle2, ShieldCheck, Sparkles, AlertCircle, Stamp } from 'lucide-react';

interface BadgeProps {
  type?: 'verified' | 'pro' | 'premium' | 'basic' | 'warning' | 'neutral';
  text?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  type = 'neutral',
  text,
  className = '',
  size = 'md',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  if (type === 'verified') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-none font-mono uppercase font-bold text-[#111111] bg-[#D7FF38] border border-[#111111] ${sizeClasses} ${className}`}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-[#111111]" />
        {text || 'VERIFIED TEACHER'}
      </span>
    );
  }

  if (type === 'pro') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-none font-mono uppercase font-bold text-[#FFFFFF] bg-[#8655FF] border border-[#111111] ${sizeClasses} ${className}`}
      >
        <Sparkles className="w-3.5 h-3.5 text-[#D7FF38]" />
        {text || 'PRO INSTRUCTOR'}
      </span>
    );
  }

  if (type === 'premium') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-none font-mono uppercase font-bold text-[#FFFFFF] bg-[#111111] border border-[#111111] ${sizeClasses} ${className}`}
      >
        <Stamp className="w-3.5 h-3.5 text-[#D7FF38]" />
        {text || 'FEATURED'}
      </span>
    );
  }

  if (type === 'warning') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-none font-mono uppercase font-bold text-[#111111] bg-[#F7F7F7] border border-[#8655FF] ${sizeClasses} ${className}`}
      >
        <AlertCircle className="w-3.5 h-3.5 text-[#8655FF]" />
        {text || 'IN REVIEW'}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-none font-mono uppercase font-bold text-[#111111] bg-[#F7F7F7] border border-[#E5E5E5] ${sizeClasses} ${className}`}
    >
      {text}
    </span>
  );
};
