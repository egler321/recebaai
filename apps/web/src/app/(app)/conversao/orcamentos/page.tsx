'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Eye, Send, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency, formatDate } from '@/lib/format';
import posthog from 'posthog-js';

const quotes = [
  { id: 'ORC-001', client: 'João Alves', service: 'Design de logo', value: 2500, status: 'sent', date: new Date(Date.now() - 2 * 86400000), followUp: new Date(Date.now() + 86400000) },
  { id: 'ORC-002', client: 'Maria Costa', service: 'Site institucional', value: 8000, status: 'viewed', date: new Date(Date.now() - 1 * 86400000), followUp: new Date(Date.now() + 2 * 86400000) },
  { id: 'ORC-003', client: 'Pedro Lima', service: 'Consultoria TI', value: 3500, status: 'negotiating', date: new Date(Date.now() - 3 * 86400000), followUp: null },
  { id: 'ORC-004', client: 'Ana Paula', service: 'Manutenção mensal', value: 1200, status: 'accepted', date: new Date(Date.now() - 4 * 86400000), followUp: null },
  { id: 'ORC-005', client: 'Carlos M.', service: 'Revisão mecânica', value: 850, status: 'paid', date: new Date(Date.now() - 5 * 86400000), followUp: null },
];

const statusMap = {
  sent:        { label: 'Enviado',       variant: 'muted' as const },
  viewed:      { label: 'Visualizado',   variant: 'brand' as const },
  negotiating: { label: 'Negociação',    variant: 'warning' as const },
  accepted:    { label: 'Aceito',        variant: 'brand' as const },
  paid:        { label: 'Pago',          variant: 'success' as const },
  lost:        { label: 'Perdido',       variant: 'danger' as const },
};

export default function OrcamentosPage() {
  const [search, setSearch] = useState('');
  const filtered = quotes.filter(
    (q) =>
      q.client.toLowerCase().includes(search.toLowerCase()) ||
      q.id.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Orçamentos</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Lista completa de orçamentos</p>
        </div>
        <Button leftIcon={<Plus size={14} />}>Novo orçamento</Button>
      </motion.div>

      <motion.div variants={itemVariants} className="flex gap-2">
        <div className="flex-1">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente ou número..."
            leftIcon={<Search size={14} />}
          />
        </div>
        <Button variant="secondary" leftIcon={<Filter size={14} />}>Filtrar</Button>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card noPad>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {['Número', 'Cliente', 'Serviço', 'Valor', 'Status', 'Data', 'Próximo follow-up', 'Ações'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((q) => (
                  <tr key={q.id} className="hover:bg-surface-700 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-[var(--text-muted)]">{q.id}</td>
                    <td className="px-4 py-3 text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">{q.client}</td>
                    <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{q.service}</td>
                    <td className="px-4 py-3 text-sm font-bold font-mono text-[var(--text-primary)]">{formatCurrency(q.value)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusMap[q.status as keyof typeof statusMap].variant} size="sm">
                        {statusMap[q.status as keyof typeof statusMap].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-muted)] whitespace-nowrap">{formatDate(q.date)}</td>
                    <td className="px-4 py-3 text-xs text-[var(--text-muted)]">
                      {q.followUp ? formatDate(q.followUp) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-surface-600 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" title="Visualizar">
                          <Eye size={14} />
                        </button>
                        <button className="p-1.5 rounded-lg hover:bg-surface-600 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" title="Enviar WhatsApp" onClick={() => posthog.capture('quote_whatsapp_sent', { quote_id: q.id, client: q.client, value: q.value, status: q.status })}>
                          <Send size={14} />
                        </button>
                        <button className="p-1.5 rounded-lg hover:bg-surface-600 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" title="Ver documento">
                          <FileText size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
