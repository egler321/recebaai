'use client';

import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/cn';
import { achievementVariants, containerVariants } from '@/lib/animations';

interface Badge {
  id: string;
  emoji: string;
  title: string;
  description: string;
  unlocked: boolean;
  xp?: number;
}

const badges: Badge[] = [
  { id: 'pix',       emoji: '⚡', title: 'Pix Ativado',       description: 'Primeira cobrança Pix enviada',       unlocked: true,  xp: 250 },
  { id: 'whatsapp',  emoji: '💬', title: 'WhatsApp Conectado', description: 'Canal WhatsApp ativo',                unlocked: true,  xp: 200 },
  { id: 'nota',      emoji: '📄', title: 'Nota na Hora',       description: 'Primeira NF-e/NFS-e emitida',         unlocked: true,  xp: 300 },
  { id: 'adimpl',    emoji: '✅', title: 'Sem Inadimplência',  description: '30 dias sem pagamento atrasado',       unlocked: false, xp: 500 },
  { id: 'maquina',   emoji: '🚀', title: 'Máquina a Todo Vapor', description: 'Todos os módulos ativos',           unlocked: false, xp: 750 },
  { id: '100pix',    emoji: '💰', title: '100 Pagamentos',     description: 'Marco de 100 pagamentos recebidos',    unlocked: false, xp: 1000 },
  { id: 'recorde',   emoji: '🏆', title: 'Mês Recorde',        description: 'Bateu recorde de receita mensal',     unlocked: false, xp: 1000 },
  { id: 'fiel',      emoji: '💎', title: 'Fiel ao Plano',      description: '3 meses consecutivos de assinatura',  unlocked: false, xp: 500 },
];

interface BadgeGridProps {
  earnedIds?: string[];
  className?: string;
}

export function BadgeGrid({ earnedIds, className }: BadgeGridProps) {
  const data = earnedIds
    ? badges.map((b) => ({ ...b, unlocked: earnedIds.includes(b.id) }))
    : badges;

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className={cn('grid grid-cols-4 sm:grid-cols-4 gap-3', className)}
    >
      {data.map((badge) => (
        <motion.div
          key={badge.id}
          variants={achievementVariants}
          title={badge.description}
          className={cn(
            'flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all duration-150',
            badge.unlocked
              ? 'bg-surface-700 border-surface-500 hover:border-brand-500/40 cursor-default'
              : 'bg-surface-800/60 border-surface-600 opacity-50 cursor-not-allowed',
          )}
        >
          <div className={cn(
            'text-2xl h-10 w-10 flex items-center justify-center rounded-lg',
            badge.unlocked ? 'bg-surface-600' : 'bg-surface-700',
          )}>
            {badge.unlocked
              ? badge.emoji
              : <Lock size={14} className="text-surface-400" />
            }
          </div>
          <p className="text-[10px] font-semibold text-[var(--text-primary)] leading-tight">
            {badge.title}
          </p>
          {badge.unlocked && badge.xp && (
            <span className="text-[9px] text-gold-400 font-bold">+{badge.xp} XP</span>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}
