import React from 'react';
import { AlertCircle } from 'lucide-react';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  helperText,
  error,
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-2 cyber-sharp ${className}`}>
      <label
        htmlFor={htmlFor}
        className="block font-mono text-xs font-bold text-[#111111] uppercase tracking-wider"
      >
        {label}
        {required && (
          <span className="text-[#8655FF] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children}

      {helperText && !error && (
        <p className="font-mono text-xs text-[#666666] leading-relaxed">{helperText}</p>
      )}

      {error && (
        <p
          role="alert"
          className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] border border-[#111111] px-2.5 py-1.5 flex items-center gap-1.5 mt-1"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
