'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Filter, Star, MessageCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency, getInitials } from '@/lib/format';
import posthog from 'posthog-js';

const clients = [
  { id: '1', name: 'João da Silva', role: 'MEI', city: 'São Paulo', total: 4800, orders: 8, lastPurchase: '3 semanas', tags: ['bicicleta', 'reparo'], isVip: true },
  { id: '2', name: 'Maria Costa', role: 'PME', city: 'São Paulo', total: 12400, orders: 14, lastPurchase: '1 semana', tags: ['site', 'marketing'], isVip: true },
  { id: '3', name: 'Carlos Mendes', role: 'Pessoa física', city: 'Campinas', total: 1200, orders: 2, lastPurchase: '2 meses', tags: ['revisão'], isVip: false },
  { id: '4', name: 'Ana Paula Ferreira', role: 'MEI', city: 'São Paulo', total: 6800, orders: 11, lastPurchase: '2 semanas', tags: ['design', 'logo'], isVip: false },
  { id: '5', name: 'Pedro Alves', role: 'PME', city: 'Guarulhos', total: 890, orders: 1, lastPurchase: '3 dias', tags: ['consultoria'], isVip: false },
  { id: '6', name: 'Fernanda Lima', role: 'Pessoa física', city: 'São Paulo', total: 2100, orders: 5, lastPurchase: '9 dias', tags: ['manutenção'], isVip: false },
];

export default function ClientesPage() {
  const [search, setSearch] = useState('');
  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.city.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Clientes</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{clients.length} clientes cadastrados</p>
        </div>
        <Button leftIcon={<Plus size={14} />} onClick={() => posthog.capture('client_created')}>Novo cliente</Button>
      </motion.div>

      <motion.div variants={itemVariants} className="flex gap-2">
        <div className="flex-1">
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome ou cidade..." leftIcon={<Search size={14} />} />
        </div>
        <Button variant="secondary" leftIcon={<Filter size={14} />}>Filtrar</Button>
      </motion.div>

      <motion.div variants={containerVariants} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((client) => (
          <motion.div key={client.id} variants={itemVariants}>
            <div className="card p-5 hover:border-brand-500/40 cursor-pointer">
              <div className="flex items-start gap-3 mb-4">
                <div className="h-11 w-11 rounded-full bg-brand-500/20 border-2 border-brand-500/30 flex items-center justify-center text-sm font-bold text-brand-300 shrink-0">
                  {getInitials(client.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{client.name}</p>
                    {client.isVip && <Star size={12} className="text-gold-400 fill-gold-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{client.role} · {client.city}</p>
                </div>
                {client.isVip && <Badge variant="gold" size="sm">VIP</Badge>}
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4 py-3 border-y border-[var(--border)] text-center">
                <div>
                  <p className="text-sm font-bold font-mono text-[var(--text-primary)]">{formatCurrency(client.total)}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Total gasto</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{client.orders}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Pedidos</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{client.lastPurchase}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">Última compra</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {client.tags.map((tag) => (
                  <Badge key={tag} variant="muted" size="sm">{tag}</Badge>
                ))}
              </div>

              <div className="flex gap-1.5">
                <button className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                  <MessageCircle size={12} /> WhatsApp
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                  <FileText size={12} /> Orçamento
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
