'use client';

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { TrendBadge } from '@/components/ui/badge';
import { useCountUp } from '@/hooks/use-count-up';
import { itemVariants } from '@/lib/animations';

type KPIVariant = 'default' | 'success' | 'warning' | 'danger' | 'achievement';

interface KPICardProps {
  title: string;
  value: number;
  format?: 'currency' | 'number' | 'percent';
  trend?: number;
  icon?: React.ReactNode;
  variant?: KPIVariant;
  progress?: number;
  progressLabel?: string;
  subtitle?: string;
  className?: string;
  isMono?: boolean;
}

const variantConfig: Record<
  KPIVariant,
  { iconBg: string; iconText: string; glow: string }
> = {
  default:     { iconBg: 'bg-brand-500/15',    iconText: 'text-brand-400',    glow: 'hover:shadow-[0_0_24px_rgba(108,71,255,0.15)]' },
  success:     { iconBg: 'bg-receita-300/10',  iconText: 'text-receita-300',  glow: 'hover:shadow-[0_0_24px_rgba(0,245,160,0.12)]' },
  warning:     { iconBg: 'bg-warning-500/10',  iconText: 'text-warning-400',  glow: 'hover:shadow-[0_0_20px_rgba(249,115,22,0.12)]' },
  danger:      { iconBg: 'bg-danger-500/10',   iconText: 'text-danger-400',   glow: 'hover:shadow-[0_0_20px_rgba(239,68,68,0.12)]' },
  achievement: { iconBg: 'bg-gold-500/10',     iconText: 'text-gold-400',     glow: 'hover:shadow-[0_0_24px_rgba(245,158,11,0.15)]' },
};

function formatValue(value: number, format: KPICardProps['format']): string {
  if (format === 'currency') {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency', currency: 'BRL',
    }).format(value);
  }
  if (format === 'percent') return `${value.toFixed(1)}%`;
  return new Intl.NumberFormat('pt-BR').format(value);
}

export function KPICard({
  title,
  value,
  format = 'number',
  trend,
  icon,
  variant = 'default',
  progress,
  progressLabel,
  subtitle,
  className,
  isMono = format === 'currency',
}: KPICardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const animatedValue = useCountUp(visible ? value : 0, 800);
  const { iconBg, iconText, glow } = variantConfig[variant];

  return (
    <motion.div
      ref={ref}
      variants={itemVariants}
      initial="initial"
      animate="animate"
      className={cn(
        'card p-5 flex flex-col gap-4 transition-all duration-200',
        glow,
        className,
      )}
    >
      {/* Header: ícone + trend */}
      <div className="flex items-start justify-between">
        {icon ? (
          <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', iconBg)}>
            <span className={cn('text-lg', iconText)}>{icon}</span>
          </div>
        ) : (
          <div className={cn('h-10 w-10 rounded-xl', iconBg)} />
        )}
        {trend !== undefined && <TrendBadge value={trend} />}
      </div>

      {/* Valor principal */}
      <div>
        <p
          className={cn(
            'leading-none font-bold text-[var(--text-primary)]',
            isMono ? 'font-[var(--font-mono)] text-2xl' : 'text-2xl',
          )}
        >
          {formatValue(animatedValue, format)}
        </p>
        <p className="text-sm text-[var(--text-muted)] mt-1 font-medium">{title}</p>
        {subtitle && (
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>
        )}
      </div>

      {/* Progress bar (opcional) */}
      {progress !== undefined && (
        <div>
          <div className="w-full h-1.5 rounded-full bg-surface-600 overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-700',
                variant === 'success' ? 'bg-receita-300' :
                variant === 'warning' ? 'bg-warning-500' :
                variant === 'danger'  ? 'bg-danger-500' :
                variant === 'achievement' ? 'bg-gold-400' : 'bg-brand-500',
              )}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          {progressLabel && (
            <p className="text-xs text-[var(--text-muted)] mt-1">{progressLabel}</p>
          )}
        </div>
      )}
    </motion.div>
  );
}
