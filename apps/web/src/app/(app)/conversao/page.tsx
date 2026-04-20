'use client';

import { motion } from 'framer-motion';
import { Plus, Filter, ArrowRight, Clock, DollarSign, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency, formatRelativeTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import posthog from 'posthog-js';

type QuoteStatus = 'sent' | 'viewed' | 'negotiating' | 'accepted' | 'paid' | 'lost';

interface Quote {
  id: string;
  client: string;
  service: string;
  value: number;
  status: QuoteStatus;
  updatedAt: Date;
  followUp: boolean;
}

const columns: { id: QuoteStatus; label: string; color: string }[] = [
  { id: 'sent',        label: 'Enviado',       color: 'text-surface-300' },
  { id: 'viewed',      label: 'Visualizado',   color: 'text-blue-400' },
  { id: 'negotiating', label: 'Em negociação', color: 'text-warning-400' },
  { id: 'accepted',    label: 'Aceito',        color: 'text-brand-400' },
  { id: 'paid',        label: 'Pago',          color: 'text-receita-300' },
];

const quotes: Quote[] = [
  { id: '1', client: 'João Alves', service: 'Design de logo', value: 2500, status: 'sent', updatedAt: new Date(Date.now() - 2 * 86400000), followUp: true },
  { id: '2', client: 'Maria Costa', service: 'Site institucional', value: 8000, status: 'viewed', updatedAt: new Date(Date.now() - 1 * 86400000), followUp: true },
  { id: '3', client: 'Pedro Lima', service: 'Consultoria TI', value: 3500, status: 'negotiating', updatedAt: new Date(Date.now() - 3 * 3600000), followUp: false },
  { id: '4', client: 'Ana Paula', service: 'Manutenção mensal', value: 1200, status: 'accepted', updatedAt: new Date(Date.now() - 1 * 3600000), followUp: false },
  { id: '5', client: 'Carlos M.', service: 'Revisão mecânica', value: 850, status: 'paid', updatedAt: new Date(Date.now() - 30 * 60000), followUp: false },
  { id: '6', client: 'Lucia S.', service: 'Assessoria contábil', value: 4200, status: 'sent', updatedAt: new Date(Date.now() - 5 * 86400000), followUp: true },
];

const statusBadge: Record<QuoteStatus, { variant: 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'gold' | 'muted' | 'outline'; label: string }> = {
  sent:        { variant: 'muted',   label: 'Enviado' },
  viewed:      { variant: 'brand',   label: 'Visualizado' },
  negotiating: { variant: 'warning', label: 'Negociação' },
  accepted:    { variant: 'brand',   label: 'Aceito' },
  paid:        { variant: 'success', label: 'Pago' },
  lost:        { variant: 'danger',  label: 'Perdido' },
};

export default function ConversaoPage() {
  const getByStatus = (status: QuoteStatus) => quotes.filter((q) => q.status === status);
  const totalOpen = quotes.filter((q) => !['paid', 'lost'].includes(q.status)).reduce((s, q) => s + q.value, 0);

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-[var(--text-primary)]">Conversão</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Funil de orçamentos e follow-ups automáticos
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" leftIcon={<Filter size={14} />} size="sm">Filtrar</Button>
          <Button leftIcon={<Plus size={14} />} size="sm" onClick={() => posthog.capture('quote_created', { source: 'conversao_page' })}>Novo orçamento</Button>
        </div>
      </motion.div>

      {/* KPIs */}
      <motion.div variants={containerVariants} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Em aberto', value: formatCurrency(totalOpen), icon: DollarSign, color: 'text-brand-400', bg: 'bg-brand-500/10' },
          { label: 'Orçamentos ativos', value: '6', icon: Check, color: 'text-receita-300', bg: 'bg-receita-300/10' },
          { label: 'Taxa de conversão', value: '34%', icon: ArrowRight, color: 'text-warning-400', bg: 'bg-warning-500/10' },
          { label: 'Follow-ups ativos', value: '3', icon: Clock, color: 'text-gold-400', bg: 'bg-gold-500/10' },
        ].map((kpi) => (
          <motion.div key={kpi.label} variants={itemVariants}>
            <Card className="p-4">
              <div className={`h-8 w-8 rounded-lg ${kpi.bg} flex items-center justify-center mb-3`}>
                <kpi.icon size={16} className={kpi.color} />
              </div>
              <p className="text-xl font-bold font-mono text-[var(--text-primary)]">{kpi.value}</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{kpi.label}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Kanban */}
      <motion.div variants={itemVariants} className="overflow-x-auto -mx-4 px-4 pb-4">
        <div className="flex gap-3 min-w-max">
          {columns.map((col) => {
            const items = getByStatus(col.id);
            return (
              <div key={col.id} className="w-64 shrink-0">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className={`text-xs font-semibold ${col.color}`}>{col.label}</span>
                  <span className="h-5 min-w-5 px-1 rounded-full bg-surface-700 text-[10px] font-bold text-[var(--text-muted)] flex items-center justify-center">
                    {items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {items.map((quote) => (
                    <div
                      key={quote.id}
                      className="card p-3 hover:border-brand-500/40 cursor-pointer"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">
                          {quote.client}
                        </p>
                        <Badge variant={statusBadge[quote.status].variant} size="sm">
                          {statusBadge[quote.status].label}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mb-2">{quote.service}</p>
                      <p className="text-base font-bold font-mono text-[var(--text-primary)]">
                        {formatCurrency(quote.value)}
                      </p>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-700">
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {formatRelativeTime(quote.updatedAt)}
                        </span>
                        {quote.followUp && (
                          <span className="text-[10px] text-receita-300 font-semibold flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-receita-300 animate-pulse" />
                            Follow-up
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <div className="h-20 rounded-xl border border-dashed border-surface-600 flex items-center justify-center">
                      <p className="text-xs text-surface-500">Vazio</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
