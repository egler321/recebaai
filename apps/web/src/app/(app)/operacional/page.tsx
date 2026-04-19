'use client';

import { motion } from 'framer-motion';
import { AlertCircle, Clock, Check, Send, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/cn';

type Priority = 'urgent' | 'attention' | 'scheduled';

interface Action {
  id: string;
  type: string;
  client: string;
  detail: string;
  value?: number;
  dueLabel: string;
  priority: Priority;
}

const actions: Action[] = [
  { id: '1', type: 'cobranca', client: 'Roberto Alves', detail: 'Fatura venceu ontem', value: 800, dueLabel: 'Ontem', priority: 'urgent' },
  { id: '2', type: 'agendamento', client: 'Carla Lima', detail: 'Confirmar consulta de hoje 14h', dueLabel: 'Hoje 14h', priority: 'urgent' },
  { id: '3', type: 'orcamento', client: 'Pedro Santos', detail: 'Sem resposta há 5 dias', value: 2200, dueLabel: 'há 5 dias', priority: 'urgent' },
  { id: '4', type: 'cobranca', client: 'Maria F.', detail: 'Vence amanhã', value: 620, dueLabel: 'Amanhã', priority: 'attention' },
  { id: '5', type: 'revisao', client: 'João Bike', detail: 'Lembrete de revisão mensal', dueLabel: 'Amanhã', priority: 'attention' },
  { id: '6', type: 'campanha', client: 'Ana Silva', detail: 'Mensagem de aniversário', dueLabel: 'Sábado', priority: 'scheduled' },
  { id: '7', type: 'agendamento', client: 'Carlos Moto', detail: 'Confirmação de agendamento', dueLabel: 'Segunda-feira', priority: 'scheduled' },
];

const priorityConfig: Record<Priority, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  urgent:    { label: 'URGENTE',   color: 'text-danger-400',  bg: 'bg-danger-500/10',  icon: AlertCircle },
  attention: { label: 'ATENÇÃO',   color: 'text-warning-400', bg: 'bg-warning-500/10', icon: Clock },
  scheduled: { label: 'PROGRAMADAS', color: 'text-surface-300', bg: 'bg-surface-600',  icon: Check },
};

export default function OperacionalPage() {
  const grouped = {
    urgent:    actions.filter((a) => a.priority === 'urgent'),
    attention: actions.filter((a) => a.priority === 'attention'),
    scheduled: actions.filter((a) => a.priority === 'scheduled'),
  };

  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-black">Operacional</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">
          Fila de ações prioritárias — {actions.length} pendentes hoje
        </p>
      </motion.div>

      {(Object.entries(grouped) as [Priority, Action[]][]).map(([priority, items]) => {
        if (items.length === 0) return null;
        const cfg = priorityConfig[priority];
        const Icon = cfg.icon;
        return (
          <motion.div key={priority} variants={itemVariants}>
            <div className="flex items-center gap-2 mb-3">
              <div className={cn('h-6 w-6 rounded-md flex items-center justify-center', cfg.bg)}>
                <Icon size={12} className={cfg.color} />
              </div>
              <span className={cn('text-xs font-bold tracking-widest uppercase', cfg.color)}>
                {cfg.label} ({items.length})
              </span>
            </div>
            <div className="space-y-2">
              {items.map((action) => (
                <Card key={action.id} className={cn(
                  'p-4',
                  priority === 'urgent' && 'border-l-2 border-l-danger-500',
                  priority === 'attention' && 'border-l-2 border-l-warning-400',
                )}>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{action.client}</p>
                        <span className="text-xs text-[var(--text-muted)]">·</span>
                        <span className="text-xs text-[var(--text-muted)]">{action.dueLabel}</span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">{action.detail}</p>
                    </div>
                    {action.value && (
                      <p className="text-sm font-bold font-mono text-[var(--text-primary)] shrink-0">
                        {formatCurrency(action.value)}
                      </p>
                    )}
                    <div className="flex gap-1.5 shrink-0">
                      <Button size="sm" leftIcon={<Send size={12} />}>
                        Enviar agora
                      </Button>
                      <Button variant="ghost" size="sm" leftIcon={<Timer size={12} />}>
                        Adiar
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Check size={12} />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        );
      })}

      {/* Automação de cobrança */}
      <motion.div variants={itemVariants}>
        <Card className="p-5">
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-4">
            Escada de lembretes de cobrança
          </h2>
          <div className="space-y-2">
            {[
              { label: 'D+0', desc: 'Aviso de vencimento hoje', tone: 'Amigável', active: true },
              { label: 'D+3', desc: 'Lembrete pós-vencimento', tone: 'Neutro', active: true },
              { label: 'D+7', desc: 'Cobrança formal', tone: 'Direto', active: true },
              { label: 'D+15', desc: 'Último aviso antes de negativação', tone: 'Firme', active: false },
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-surface-700 border border-surface-500">
                <span className="text-xs font-bold font-mono text-brand-400 w-10 shrink-0">{step.label}</span>
                <div className="flex-1">
                  <p className="text-sm text-[var(--text-primary)]">{step.desc}</p>
                  <p className="text-xs text-[var(--text-muted)]">Tom: {step.tone}</p>
                </div>
                <Badge variant={step.active ? 'success' : 'muted'} dot={step.active}>
                  {step.active ? 'Ativo' : 'Inativo'}
                </Badge>
                <Button variant="ghost" size="sm">Editar</Button>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
