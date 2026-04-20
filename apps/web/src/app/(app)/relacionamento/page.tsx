'use client';

import { motion } from 'framer-motion';
import { Plus, Play, Pause, Copy, BarChart2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatDate } from '@/lib/format';
import posthog from 'posthog-js';

const campaigns = [
  {
    id: '1', title: 'Aniversariantes de Abril', type: 'WhatsApp', recipients: 47,
    sent: 47, delivered: 45, replied: 12, scheduledAt: new Date('2026-04-01'),
    status: 'completed',
  },
  {
    id: '2', title: 'Reativação de inativos (30d)', type: 'WhatsApp', recipients: 28,
    sent: 22, delivered: 21, replied: 6, scheduledAt: new Date('2026-04-18'),
    status: 'active',
  },
  {
    id: '3', title: 'Promoção Dia das Mães', type: 'WhatsApp', recipients: 120,
    sent: 0, delivered: 0, replied: 0, scheduledAt: new Date('2026-05-11'),
    status: 'scheduled',
  },
];

const statusConfig = {
  completed: { label: 'Concluída', variant: 'success' as const },
  active:    { label: 'Ativa',     variant: 'brand' as const, dot: true },
  scheduled: { label: 'Agendada',  variant: 'muted' as const },
  paused:    { label: 'Pausada',   variant: 'warning' as const },
};

export default function RelacionamentoPage() {
  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Relacionamento</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Campanhas de WhatsApp e conteúdo de valor</p>
        </div>
        <Button leftIcon={<Plus size={14} />} onClick={() => posthog.capture('campaign_created', { channel: 'whatsapp' })}>Nova campanha</Button>
      </motion.div>

      {/* KPIs */}
      <motion.div variants={containerVariants} className="grid grid-cols-3 gap-3">
        {[
          { label: 'Campanhas ativas', value: '2', color: 'text-brand-400' },
          { label: 'Taxa de resposta média', value: '26.4%', color: 'text-receita-300' },
          { label: 'Clientes alcançados', value: '195', color: 'text-gold-400' },
        ].map((kpi) => (
          <motion.div key={kpi.label} variants={itemVariants}>
            <Card className="p-4 text-center">
              <p className={`text-2xl font-bold font-mono ${kpi.color}`}>{kpi.value}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">{kpi.label}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <div className="flex gap-1 p-1 bg-surface-700 rounded-xl w-fit">
          {['Campanhas Ativas', 'Rascunhos', 'Arquivadas', 'Templates'].map((tab, i) => (
            <button
              key={tab}
              className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
                i === 0
                  ? 'bg-brand-500 text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Campaign cards */}
      <motion.div variants={containerVariants} className="space-y-3">
        {campaigns.map((camp) => {
          const replyRate = camp.sent > 0 ? (camp.replied / camp.sent) * 100 : 0;
          const deliveryRate = camp.sent > 0 ? (camp.delivered / camp.sent) * 100 : 0;
          const cfg = statusConfig[camp.status as keyof typeof statusConfig];

          return (
            <motion.div key={camp.id} variants={itemVariants}>
              <Card className="p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-brand-500/10 flex items-center justify-center">
                      <MessageCircle size={18} className="text-brand-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{camp.title}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {camp.type} · {camp.recipients} destinatários · {formatDate(camp.scheduledAt)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={cfg.variant} dot={'dot' in cfg ? cfg.dot : false}>
                    {cfg.label}
                  </Badge>
                </div>

                {camp.sent > 0 && (
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-[var(--text-muted)] mb-1">Enviadas</p>
                      <p className="text-sm font-bold text-[var(--text-primary)]">{camp.sent}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)] mb-1">Entregues</p>
                      <p className="text-sm font-bold text-[var(--text-primary)]">{camp.delivered}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-muted)] mb-1">Respondidas</p>
                      <p className="text-sm font-bold text-receita-300">{camp.replied}</p>
                    </div>
                  </div>
                )}

                {camp.sent > 0 && (
                  <div className="space-y-2 mb-4">
                    <ProgressBar
                      value={deliveryRate}
                      size="sm"
                      variant="brand"
                      label={`Entrega: ${deliveryRate.toFixed(0)}%`}
                      showLabel
                    />
                    <ProgressBar
                      value={replyRate}
                      size="sm"
                      variant="receita"
                      label={`Taxa de resposta: ${replyRate.toFixed(1)}%`}
                      showLabel
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" leftIcon={<BarChart2 size={12} />}>
                    Ver detalhes
                  </Button>
                  <Button variant="ghost" size="sm" leftIcon={<Copy size={12} />}>
                    Duplicar
                  </Button>
                  {camp.status === 'active' && (
                    <Button variant="ghost" size="sm" leftIcon={<Pause size={12} />}>
                      Pausar
                    </Button>
                  )}
                  {camp.status === 'paused' && (
                    <Button variant="ghost" size="sm" leftIcon={<Play size={12} />}>
                      Retomar
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
