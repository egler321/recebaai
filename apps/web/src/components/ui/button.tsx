'use client';

import { forwardRef } from 'react';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-400 active:bg-brand-600 shadow-[0_0_20px_rgba(108,71,255,0.3)] hover:shadow-[0_0_28px_rgba(108,71,255,0.45)]',
  secondary:
    'bg-surface-700 text-surface-50 hover:bg-surface-600 active:bg-surface-800 border border-surface-500',
  ghost:
    'bg-transparent text-surface-200 hover:bg-surface-700 hover:text-surface-50 active:bg-surface-800',
  danger:
    'bg-danger-500 text-white hover:bg-danger-400 active:bg-danger-600',
  success:
    'bg-receita-400 text-surface-900 hover:bg-receita-300 active:bg-receita-500 font-semibold',
  outline:
    'bg-transparent border border-surface-500 text-surface-100 hover:border-brand-500 hover:text-brand-400',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm:   'h-8 px-3 text-xs gap-1.5 rounded-md',
  md:   'h-10 px-4 text-sm gap-2 rounded-lg',
  lg:   'h-12 px-6 text-base gap-2.5 rounded-xl',
  icon: 'h-10 w-10 rounded-lg',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      className,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer select-none',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'focus-visible:outline-2 focus-visible:outline-brand-400 focus-visible:outline-offset-2',
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        {...props}
      >
        {loading ? (
          <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : leftIcon ? (
          <span className="shrink-0">{leftIcon}</span>
        ) : null}
        {children && <span>{children}</span>}
        {!loading && rightIcon ? (
          <span className="shrink-0">{rightIcon}</span>
        ) : null}
      </button>
    );
  },
);

Button.displayName = 'Button';
