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
    <div className={`space-y-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="block font-mono text-xs font-bold text-ink uppercase tracking-wider"
      >
        {label}
        {required && (
          <span className="text-red-700 ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children}

      {helperText && !error && (
        <p className="font-sans text-xs text-ink-muted">{helperText}</p>
      )}

      {error && (
        <p
          role="alert"
          className="font-sans text-xs font-semibold text-red-700 flex items-center gap-1.5 mt-1"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
