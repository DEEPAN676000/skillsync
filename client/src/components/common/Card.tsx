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
  const accentBorderClasses: Record<string, string> = {
    default: 'border-[#E5E5E5]',
    learner: 'border-[#111111]',
    teacher: 'border-[#111111] border-t-2 border-t-[#8655FF]',
    mustard: 'border-[#111111] border-t-2 border-t-[#D7FF38]',
    burgundy: 'border-[#8655FF]',
  };

  const padClasses: Record<string, string> = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  return (
    <div
      className={`bg-[#FFFFFF] border rounded-none ${accentBorderClasses[accent]} ${padClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
};
