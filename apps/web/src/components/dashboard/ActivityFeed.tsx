'use client';

import { motion } from 'framer-motion';
import {
  DollarSign, MessageCircle, FileCheck, UserPlus,
  AlertCircle, CheckCircle, Clock,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatRelativeTime } from '@/lib/format';
import { containerVariants, slideInLeftVariants } from '@/lib/animations';

type ActivityType = 'payment' | 'message' | 'fiscal' | 'client' | 'alert' | 'success' | 'schedule';

interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  time: Date | string;
  amount?: number;
}

const typeConfig: Record<ActivityType, { icon: React.ElementType; color: string; bg: string }> = {
  payment:  { icon: DollarSign,     color: 'text-receita-300', bg: 'bg-receita-300/10' },
  message:  { icon: MessageCircle,  color: 'text-brand-400',   bg: 'bg-brand-500/10' },
  fiscal:   { icon: FileCheck,      color: 'text-gold-400',    bg: 'bg-gold-500/10' },
  client:   { icon: UserPlus,       color: 'text-blue-400',    bg: 'bg-blue-500/10' },
  alert:    { icon: AlertCircle,    color: 'text-warning-400', bg: 'bg-warning-500/10' },
  success:  { icon: CheckCircle,    color: 'text-receita-300', bg: 'bg-receita-300/10' },
  schedule: { icon: Clock,          color: 'text-surface-300', bg: 'bg-surface-600' },
};

const sampleActivities: ActivityItem[] = [
  { id: '1', type: 'payment',  title: 'Pix recebido', description: 'Carlos Mendes — R$ 850,00', time: new Date(Date.now() - 2 * 60000) },
  { id: '2', type: 'fiscal',   title: 'NF-e autorizada', description: '#000124 — R$ 1.200,00', time: new Date(Date.now() - 8 * 60000) },
  { id: '3', type: 'message',  title: 'Follow-up enviado', description: '8 clientes inativos', time: new Date(Date.now() - 22 * 60000) },
  { id: '4', type: 'success',  title: 'Orçamento aceito', description: 'Ana Paula — R$ 3.500,00', time: new Date(Date.now() - 45 * 60000) },
  { id: '5', type: 'client',   title: 'Novo cliente cadastrado', description: 'Pedro Alves', time: new Date(Date.now() - 2 * 3600000) },
  { id: '6', type: 'alert',    title: 'Cobrança vencida', description: 'Maria Santos — R$ 420,00', time: new Date(Date.now() - 3 * 3600000) },
];

interface ActivityFeedProps {
  items?: ActivityItem[];
  maxItems?: number;
  showAll?: boolean;
}

export function ActivityFeed({ items = sampleActivities, maxItems = 6, showAll = false }: ActivityFeedProps) {
  const displayed = showAll ? items : items.slice(0, maxItems);

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="space-y-1"
    >
      {displayed.map((item) => {
        const { icon: Icon, color, bg } = typeConfig[item.type];
        return (
          <motion.div
            key={item.id}
            variants={slideInLeftVariants}
            className="flex items-start gap-3 p-3 rounded-xl hover:bg-surface-700 transition-colors cursor-pointer group"
          >
            <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5', bg)}>
              <Icon size={14} className={color} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                {item.title}
              </p>
              {item.description && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                  {item.description}
                </p>
              )}
            </div>
            <span className="text-[10px] text-[var(--text-muted)] shrink-0 mt-0.5">
              {formatRelativeTime(item.time)}
            </span>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
