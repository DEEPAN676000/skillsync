import React from 'react';
import { Sparkles } from 'lucide-react';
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
      className={`p-8 sm:p-10 text-center bg-softwhite border-2 border-dashed border-ink/40 rounded-2xl space-y-4 ${className}`}
    >
      <div className="w-14 h-14 mx-auto rounded-2xl bg-mustard/40 border-2 border-ink flex items-center justify-center text-ink shadow-brutal-sm">
        {icon || <Sparkles className="w-6 h-6 text-burgundy" />}
      </div>
      <div className="space-y-1 max-w-md mx-auto">
        <h3 className="font-display text-lg text-ink">{title}</h3>
        <p className="font-sans text-sm text-ink-muted">{description}</p>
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
