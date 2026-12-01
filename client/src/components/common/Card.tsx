import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  accent?: 'default' | 'learner' | 'teacher' | 'mustard' | 'burgundy';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  accent = 'default',
  padding = 'md',
}) => {
  const shadowClasses: Record<string, string> = {
    default: 'shadow-brutal',
    learner: 'shadow-[5px_5px_0px_#A9B99C]',
    teacher: 'shadow-[5px_5px_0px_#D98778]',
    mustard: 'shadow-[5px_5px_0px_#E9C66D]',
    burgundy: 'shadow-[5px_5px_0px_#702F40]',
  };

  const padClasses: Record<string, string> = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  return (
    <div
      className={`bg-softwhite border-2 border-ink rounded-2xl ${shadowClasses[accent]} ${padClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
};
