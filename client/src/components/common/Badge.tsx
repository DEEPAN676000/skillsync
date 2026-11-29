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
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  if (type === 'verified') {
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono uppercase font-bold text-charcoal bg-acid border border-charcoal shadow-brutal-sm ${sizeClasses} ${className}`}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-forest" />
        {text || 'VERIFIED RESIDENT'}
      </span>
    );
  }

  if (type === 'pro') {
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono uppercase font-bold text-white bg-tangerine border border-charcoal shadow-brutal-sm ${sizeClasses} ${className}`}
      >
        <Sparkles className="w-3.5 h-3.5 text-white" />
        {text || 'MASTER ATELIER'}
      </span>
    );
  }

  if (type === 'premium') {
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono uppercase font-bold text-charcoal bg-lavender border border-charcoal shadow-brutal-sm ${sizeClasses} ${className}`}
      >
        <Stamp className="w-3.5 h-3.5 text-forest" />
        {text || 'EXHIBITION EDITION'}
      </span>
    );
  }

  if (type === 'warning') {
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono uppercase font-bold text-charcoal bg-rose border border-charcoal shadow-brutal-sm ${sizeClasses} ${className}`}
      >
        <AlertCircle className="w-3.5 h-3.5 text-forest" />
        {text || 'IN CURATION'}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center font-mono uppercase font-bold text-charcoal bg-gallery-mat border border-charcoal/60 ${sizeClasses} ${className}`}
    >
      {text}
    </span>
  );
};
