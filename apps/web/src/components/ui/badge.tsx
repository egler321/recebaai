import { cn } from '@/lib/cn';

type BadgeVariant =
  | 'default'
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'gold'
  | 'muted'
  | 'outline';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
  children: React.ReactNode;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:  'bg-surface-600 text-surface-100 border-surface-500',
  brand:    'bg-brand-500/15 text-brand-300 border-brand-500/30',
  success:  'bg-receita-300/10 text-receita-300 border-receita-300/20',
  warning:  'bg-warning-500/10 text-warning-400 border-warning-500/20',
  danger:   'bg-danger-500/10 text-danger-400 border-danger-500/20',
  gold:     'bg-gold-500/10 text-gold-400 border-gold-500/20',
  muted:    'bg-transparent text-surface-300 border-surface-500',
  outline:  'bg-transparent text-surface-100 border-surface-400',
};

const sizeStyles = {
  sm: 'text-[10px] px-1.5 py-0.5 gap-1',
  md: 'text-xs px-2 py-0.5 gap-1.5',
};

const dotColors: Record<BadgeVariant, string> = {
  default:  'bg-surface-300',
  brand:    'bg-brand-400',
  success:  'bg-receita-300',
  warning:  'bg-warning-400',
  danger:   'bg-danger-400',
  gold:     'bg-gold-400',
  muted:    'bg-surface-400',
  outline:  'bg-surface-300',
};

export function Badge({
  variant = 'default',
  size = 'md',
  className,
  children,
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium border leading-none',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColors[variant])}
        />
      )}
      {children}
    </span>
  );
}

export function TrendBadge({ value }: { value: number }) {
  const isPositive = value > 0;
  const isNeutral = value === 0;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full',
        isNeutral
          ? 'text-surface-300 bg-surface-600'
          : isPositive
            ? 'text-receita-300 bg-receita-300/10'
            : 'text-danger-400 bg-danger-500/10',
      )}
    >
      {isNeutral ? '→' : isPositive ? '↑' : '↓'} {Math.abs(value).toFixed(1)}%
    </span>
  );
}
