'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Plus, ArrowUpRight, FileText, Megaphone, Flame,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { containerVariants, itemVariants } from '@/lib/animations';

const actions = [
  {
    label: 'Novo orçamento',
    icon: Plus,
    href: '/conversao/orcamentos?new=1',
    color: 'text-brand-400',
    bg: 'bg-brand-500/10 hover:bg-brand-500/20 border-brand-500/20',
  },
  {
    label: 'Cobrar cliente',
    icon: ArrowUpRight,
    href: '/operacional?action=cobrar',
    color: 'text-receita-300',
    bg: 'bg-receita-300/10 hover:bg-receita-300/15 border-receita-300/20',
  },
  {
    label: 'Emitir nota',
    icon: FileText,
    href: '/fiscal/emitir',
    color: 'text-gold-400',
    bg: 'bg-gold-500/10 hover:bg-gold-500/15 border-gold-500/20',
  },
  {
    label: 'Enviar campanha',
    icon: Megaphone,
    href: '/relacionamento?new=1',
    color: 'text-warning-400',
    bg: 'bg-warning-500/10 hover:bg-warning-500/15 border-warning-500/20',
  },
];

interface QuickActionsProps {
  streak?: number;
}

export function QuickActions({ streak = 5 }: QuickActionsProps) {
  return (
    <div className="card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-[var(--text-secondary)]">Ações rápidas</h3>

      <motion.div
        variants={containerVariants}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 gap-2"
      >
        {actions.map((action) => (
          <motion.div key={action.label} variants={itemVariants}>
            <Link
              href={action.href}
              className={cn(
                'flex items-center gap-2.5 p-3 rounded-xl border transition-all duration-150',
                'group hover:-translate-y-0.5 hover:shadow-md',
                action.bg,
              )}
            >
              <action.icon size={16} className={cn('shrink-0', action.color)} />
              <span className="text-xs font-medium text-[var(--text-primary)] leading-tight">
                {action.label}
              </span>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Streak */}
      {streak > 0 && (
        <div className="flex items-center gap-2 pt-1 border-t border-[var(--border)]">
          <Flame size={16} className="text-warning-400" />
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {streak} dias
          </span>
          <span className="text-xs text-[var(--text-muted)]">de sequência ativa 🔥</span>
        </div>
      )}
    </div>
  );
}
