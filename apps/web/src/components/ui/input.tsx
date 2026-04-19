'use client';

import { forwardRef } from 'react';
import { cn } from '@/lib/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-[var(--text-muted)] pointer-events-none">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-10 rounded-lg border bg-surface-600 text-[var(--text-primary)] text-sm',
              'border-[var(--border)] placeholder:text-[var(--text-muted)]',
              'transition-colors duration-150',
              'focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30',
              error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/30',
              leftIcon ? 'pl-10 pr-3' : 'px-3',
              rightIcon ? 'pr-10' : '',
              className,
            )}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3 text-[var(--text-muted)]">
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p className="text-xs text-danger-400" role="alert">
            {error}
          </p>
        )}
        {!error && hint && (
          <p className="text-xs text-[var(--text-muted)]">{hint}</p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-[var(--text-secondary)]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-lg border bg-surface-600 text-[var(--text-primary)] text-sm',
            'border-[var(--border)] placeholder:text-[var(--text-muted)]',
            'transition-colors duration-150 p-3 resize-none min-h-[80px]',
            'focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30',
            error && 'border-danger-500',
            className,
          )}
          {...props}
        />
        {error && <p className="text-xs text-danger-400">{error}</p>}
        {!error && hint && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
