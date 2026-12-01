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
    learner: 'bg-[#2F5D46] hover:bg-[#244A37] text-softwhite border-2 border-ink shadow-brutal',
    teacher: 'bg-terracotta hover:bg-terracotta-hover text-softwhite border-2 border-ink shadow-brutal',
    primary: 'bg-burgundy hover:bg-burgundy-light text-softwhite border-2 border-ink shadow-brutal',
    secondary: 'bg-softwhite hover:bg-cream-dark text-ink border-2 border-ink shadow-brutal-sm',
    danger: 'bg-[#B91C1C] hover:bg-[#991B1B] text-softwhite border-2 border-ink shadow-brutal-sm',
    ghost: 'bg-transparent hover:bg-cream-dark text-ink border-2 border-transparent',
  };

  const sizeClasses: Record<string, string> = {
    sm: 'px-3 py-2 text-xs min-h-[44px]',
    md: 'px-5 py-2.5 text-xs sm:text-sm min-h-[44px]',
    lg: 'px-6 py-3.5 text-sm min-h-[48px]',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-mono font-bold uppercase tracking-wider transition hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : icon}
      <span>{children}</span>
    </button>
  );
};
