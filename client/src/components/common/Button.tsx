import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'learner' | 'teacher' | 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const variantClasses: Record<string, string> = {
    learner: 'bg-[#111111] hover:bg-[#222222] text-[#FFFFFF] border border-[#111111]',
    teacher: 'bg-[#8655FF] hover:bg-[#6F3DE8] text-[#FFFFFF] border border-[#111111]',
    primary: 'bg-[#111111] hover:bg-[#222222] text-[#FFFFFF] border border-[#111111]',
    secondary: 'bg-[#FFFFFF] hover:bg-[#F7F7F7] text-[#111111] border border-[#111111]',
    danger: 'bg-[#FFFFFF] hover:bg-[#111111] text-[#111111] hover:text-[#D7FF38] border border-[#111111]',
    ghost: 'bg-transparent hover:bg-[#F7F7F7] text-[#111111] border border-transparent',
  };

  const sizeClasses: Record<string, string> = {
    sm: 'px-4 py-2 text-xs min-h-[40px]',
    md: 'px-5 py-2.5 text-xs sm:text-sm min-h-[44px]',
    lg: 'px-7 py-3.5 text-sm min-h-[50px]',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-none font-mono font-bold uppercase tracking-wider transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#8655FF]" /> : icon}
      <span>{children}</span>
    </button>
  );
};
