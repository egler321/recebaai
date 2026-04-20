'use client';

import { cn } from '@/lib/cn';

interface CardProps {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  elevated?: boolean;
  noPad?: boolean;
  glowVariant?: 'brand' | 'receita' | 'gold' | 'danger' | 'none';
}

const glowStyles = {
  brand:   'hover:shadow-[0_0_28px_rgba(108,71,255,0.2)] hover:border-brand-500/40',
  receita: 'hover:shadow-[0_0_24px_rgba(0,245,160,0.15)] hover:border-receita-300/30',
  gold:    'hover:shadow-[0_0_24px_rgba(245,158,11,0.2)] hover:border-gold-500/30',
  danger:  'hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:border-danger-500/30',
  none:    '',
};

export function Card({
  className,
  children,
  onClick,
  elevated = false,
  noPad = false,
  glowVariant = 'none',
}: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl border transition-all duration-150',
        elevated
          ? 'bg-[var(--surface-raised)] border-[var(--border)]'
          : 'bg-[var(--surface)] border-[var(--border)]',
        !noPad && 'p-5',
        onClick && 'cursor-pointer',
        'shadow-[var(--shadow-card)]',
        glowStyles[glowVariant],
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex items-center justify-between mb-4', className)}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h3 className={cn('text-sm font-semibold text-[var(--text-secondary)]', className)}>
      {children}
    </h3>
  );
}

export function CardDivider() {
  return <div className="h-px bg-[var(--border)] my-4" />;
}
