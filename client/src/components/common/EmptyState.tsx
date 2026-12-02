import React from 'react';
import { Square } from 'lucide-react';
import { Button } from './Button.js';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: 'learner' | 'teacher' | 'primary' | 'secondary';
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = 'primary',
  className = '',
}) => {
  return (
    <div
      className={`p-8 sm:p-10 text-center bg-[#F7F7F7] border border-[#E5E5E5] rounded-none space-y-4 ${className}`}
    >
      <div className="w-12 h-12 mx-auto rounded-none bg-[#FFFFFF] border border-[#111111] flex items-center justify-center text-[#8655FF]">
        {icon || <Square className="w-5 h-5" />}
      </div>
      <div className="space-y-1 max-w-md mx-auto">
        <h3 className="font-mono font-bold text-sm uppercase tracking-wider text-[#111111]">{title}</h3>
        <p className="font-sans text-xs text-[#888888]">{description}</p>
      </div>
      {actionLabel && onAction && (
        <div className="pt-1">
          <Button variant={actionVariant} onClick={onAction} size="sm">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
