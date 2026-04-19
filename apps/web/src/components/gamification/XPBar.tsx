'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ProgressBar } from '@/components/ui/progress';

const levels = [
  { level: 1, title: 'Iniciante',    minXP: 0,     maxXP: 500,   color: 'text-surface-300' },
  { level: 2, title: 'Empreendedor', minXP: 500,   maxXP: 1500,  color: 'text-amber-600' },
  { level: 3, title: 'Profissional', minXP: 1500,  maxXP: 4000,  color: 'text-surface-200' },
  { level: 4, title: 'Expert',       minXP: 4000,  maxXP: 10000, color: 'text-gold-400' },
  { level: 5, title: 'Mestre da Receita', minXP: 10000, maxXP: 99999, color: 'gradient-text' },
];

function getLevelInfo(xp: number) {
  return levels.findLast((l) => xp >= l.minXP) ?? levels[0];
}

interface XPBarProps {
  xp: number;
  className?: string;
  compact?: boolean;
}

export function XPBar({ xp, className, compact = false }: XPBarProps) {
  const current = getLevelInfo(xp);
  const next = levels[current.level] ?? current;
  const progress = ((xp - current.minXP) / (next.maxXP - current.minXP)) * 100;
  const toNext = next.maxXP - xp;

  if (compact) {
    return (
      <div className={cn('space-y-1', className)}>
        <ProgressBar value={progress} size="sm" variant="brand" />
        <div className="flex justify-between text-[10px] text-[var(--text-muted)]">
          <span>{xp.toLocaleString('pt-BR')} XP</span>
          <span>Nv.{current.level}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-brand-500/15 flex items-center justify-center">
            <Star size={16} className="text-brand-400" />
          </div>
          <div>
            <p className={cn('text-sm font-bold', current.color === 'gradient-text' ? '' : current.color)}>
              {current.level === 5 ? (
                <span className="gradient-text">Nível {current.level}: {current.title}</span>
              ) : (
                `Nível ${current.level}: ${current.title}`
              )}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {xp.toLocaleString('pt-BR')} / {next.maxXP.toLocaleString('pt-BR')} XP
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-brand-400">
          {progress.toFixed(0)}%
        </span>
      </div>

      <div className="relative h-2.5 bg-surface-600 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
          className="h-full rounded-full bg-brand-500"
        />
      </div>

      {current.level < 5 && (
        <p className="text-xs text-[var(--text-muted)]">
          Próximo nível: <span className="text-brand-400 font-medium">{levels[current.level].title}</span> em {toNext.toLocaleString('pt-BR')} XP
        </p>
      )}
    </div>
  );
}
