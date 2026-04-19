'use client';

import { motion } from 'framer-motion';
import { Plus, RefreshCw, Users, Edit, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency } from '@/lib/format';

const flows = [
  { id: '1', title: 'Lembrete mensal de revisão', service: 'Revisão de moto', interval: 30, clients: 23, nextSend: 7, active: true, recovered: 14200 },
  { id: '2', title: 'Recompra de produto', service: 'Suplementos', interval: 45, clients: 18, nextSend: 12, active: true, recovered: 8600 },
  { id: '3', title: 'Renovação de contrato', service: 'Seguro mensal', interval: 365, clients: 5, nextSend: 45, active: false, recovered: 0 },
];

const opportunities = [
  { id: '1', segment: 'Clientes de serviço há +60 dias', count: 12, potentialValue: 15000 },
  { id: '2', segment: 'Última compra > 90 dias', count: 8, potentialValue: 9600 },
  { id: '3', segment: 'Produto sazonal — inverno', count: 31, potentialValue: 24000 },
];

export default function RecompraPage() {
  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Recompra</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Fluxos de retorno e lembretes de recompra</p>
        </div>
        <Button leftIcon={<Plus size={14} />}>Novo fluxo</Button>
      </motion.div>

      {/* KPI: receita recuperada */}
      <motion.div variants={itemVariants}>
        <Card className="p-5 border-receita-300/20 bg-receita-300/5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-receita-300/15 flex items-center justify-center">
              <RefreshCw size={22} className="text-receita-300" />
            </div>
            <div>
              <p className="text-2xl font-black font-mono text-receita-300">
                {formatCurrency(22800)}
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                Receita recuperada por recompra este mês
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Fluxos ativos */}
      <motion.div variants={itemVariants}>
        <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Fluxos ativos</h2>
        <div className="space-y-3">
          {flows.map((flow) => (
            <Card key={flow.id} className="p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                    flow.active ? 'bg-brand-500/10' : 'bg-surface-600'
                  }`}>
                    <RefreshCw size={16} className={flow.active ? 'text-brand-400' : 'text-surface-400'} />
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{flow.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Serviço: {flow.service} · Intervalo: {flow.interval} dias
                    </p>
                  </div>
                </div>
                <Badge variant={flow.active ? 'success' : 'muted'} dot={flow.active}>
                  {flow.active ? 'Ativo' : 'Pausado'}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4 py-3 border-y border-[var(--border)]">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Clientes</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Users size={12} className="text-brand-400" />
                    <p className="text-sm font-bold text-[var(--text-primary)]">{flow.clients}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Próximos envios</p>
                  <p className="text-sm font-bold text-warning-400">{flow.nextSend} amanhã</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Receita gerada</p>
                  <p className="text-sm font-bold font-mono text-receita-300">{formatCurrency(flow.recovered)}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" size="sm" leftIcon={<Edit size={12} />}>Editar</Button>
                <Button variant="ghost" size="sm" leftIcon={<Users size={12} />}>Ver clientes</Button>
                {flow.active && <Button variant="ghost" size="sm" leftIcon={<Pause size={12} />}>Pausar</Button>}
              </div>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* Oportunidades */}
      <motion.div variants={itemVariants}>
        <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Oportunidades identificadas</h2>
        <div className="space-y-2">
          {opportunities.map((opp) => (
            <div key={opp.id} className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] hover:border-brand-500/40 transition-colors">
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--text-primary)]">{opp.segment}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {opp.count} clientes · {formatCurrency(opp.potentialValue)} potencial
                </p>
              </div>
              <Button size="sm">Ativar lembrete</Button>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
