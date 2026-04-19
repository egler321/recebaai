'use client';

import { motion } from 'framer-motion';
import { Target, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';

interface GoalBarProps {
  current: number;
  target: number;
  month?: string;
  daysLeft?: number;
  className?: string;
}

export function GoalBar({
  current,
  target,
  month = 'Abril',
  daysLeft = 13,
  className,
}: GoalBarProps) {
  const pct = Math.min((current / target) * 100, 100);
  const isAchieved = pct >= 100;

  return (
    <div
      className={cn(
        'card p-4 border',
        isAchieved
          ? 'border-receita-300/30 bg-receita-300/5'
          : 'border-[var(--border)]',
        className,
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={cn(
            'h-8 w-8 rounded-lg flex items-center justify-center',
            isAchieved ? 'bg-receita-300/15' : 'bg-brand-500/10',
          )}>
            {isAchieved
              ? <TrendingUp size={16} className="text-receita-300" />
              : <Target size={16} className="text-brand-400" />
            }
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Meta de {month}
            </p>
            {!isAchieved && (
              <p className="text-xs text-[var(--text-muted)]">
                Faltam {daysLeft} dias
              </p>
            )}
          </div>
        </div>
        <span className={cn(
          'text-sm font-bold',
          isAchieved ? 'text-receita-300' : 'text-[var(--text-primary)]',
        )}>
          {pct.toFixed(0)}%
        </span>
      </div>

      {/* Progress */}
      <div className="relative h-2.5 bg-surface-600 rounded-full overflow-hidden mb-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
          className={cn(
            'h-full rounded-full',
            isAchieved
              ? 'bg-receita-300'
              : pct > 70
                ? 'bg-brand-500'
                : pct > 40
                  ? 'bg-warning-500'
                  : 'bg-danger-500',
          )}
        />
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--text-muted)]">
          {formatCurrency(current)}
        </span>
        <span className="text-[var(--text-muted)] font-medium">
          {formatCurrency(target)}
        </span>
      </div>

      {isAchieved && (
        <p className="text-xs font-semibold text-receita-300 mt-2 text-center">
          🎉 Meta atingida!
        </p>
      )}
    </div>
  );
}
