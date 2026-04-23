'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Phone, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { containerVariants, itemVariants } from '@/lib/animations';

type Lead = {
  id: string;
  tipo_lp: 'imobiliarias' | 'clinicas' | 'barbearias';
  nome: string;
  whatsapp: string;
  dados: Record<string, unknown>;
  lgpd: boolean;
  status: 'novo' | 'contatado' | 'convertido' | 'perdido';
  obs_interna?: string;
  created_at: string;
};

export default function LeadsPage() {
  const [search, setSearch] = useState('');
  const [tipoFilter, setTipoFilter] = useState<'all' | 'imobiliarias' | 'clinicas' | 'barbearias'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | Lead['status']>('all');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (tipoFilter !== 'all') params.set('tipo', tipoFilter);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search) params.set('search', search);

    const res = await fetch(`/api/admin/leads?${params}`);
    const data = await res.json();
    if (!data.error) {
      setLeads(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const updateStatus = async (id: string, status: Lead['status']) => {
    await fetch('/api/admin/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setLeads(leads.map(l => l.id === id ? { ...l, status } : l));
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getWpLink = (phone: string) => {
    const clean = phone.replace(/\D/g, '');
    return `https://wa.me/55${clean}`;
  };

  const tipoLpLabel = (tipo: Lead['tipo_lp']) => {
    if (tipo === 'imobiliarias') return 'Imobiliárias';
    if (tipo === 'barbearias') return 'Barbearias';
    return 'Clínicas';
  };

  const tipoLpBadgeVariant = (tipo: Lead['tipo_lp']) => {
    if (tipo === 'imobiliarias') return 'brand' as const;
    if (tipo === 'barbearias') return 'success' as const;
    return 'default' as const;
  };

  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Leads LP</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {leads.length} leads das landing pages
          </p>
        </div>
        <Button leftIcon={<Plus size={14} />} onClick={fetchLeads}>Atualizar</Button>
      </motion.div>

      <motion.div variants={itemVariants} className="flex gap-2 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou WhatsApp..."
            leftIcon={<Search size={14} />}
          />
        </div>
        <select
          value={tipoFilter}
          onChange={(e) => { setTipoFilter(e.target.value as typeof tipoFilter); fetchLeads(); }}
          className="input h-10 rounded-lg bg-surface-800 border border-surface-600 px-3 text-sm"
        >
          <option value="all">Todas as LPs</option>
          <option value="imobiliarias">Imobiliárias</option>
          <option value="clinicas">Clínicas</option>
          <option value="barbearias">Barbearias</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value as typeof statusFilter); fetchLeads(); }}
          className="input h-10 rounded-lg bg-surface-800 border border-surface-600 px-3 text-sm"
        >
          <option value="all">Todos status</option>
          <option value="novo">Novo</option>
          <option value="contatado">Contatado</option>
          <option value="convertido">Convertido</option>
          <option value="perdido">Perdido</option>
        </select>
        <Button onClick={fetchLeads}>Filtrar</Button>
      </motion.div>

      {loading ? (
        <div className="text-center py-12 text-[var(--text-muted)]">
          Carregando...
        </div>
      ) : leads.length === 0 ? (
        <div className="text-center py-12 text-[var(--text-muted)]">
          Nenhum lead encontrado
        </div>
      ) : (
        <motion.div variants={containerVariants} className="space-y-3">
          {leads.map((lead) => (
            <motion.div
              key={lead.id}
              variants={itemVariants}
              className="card p-4 hover:border-brand-500/40"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-surface-700 flex items-center justify-center text-sm font-bold text-brand-400 shrink-0">
                    {lead.nome.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-[var(--text-primary)] truncate">
                        {lead.nome}
                      </p>
                      <Badge variant={tipoLpBadgeVariant(lead.tipo_lp)} size="sm">
                        {tipoLpLabel(lead.tipo_lp)}
                      </Badge>
                    </div>
                    <p className="text-sm text-[var(--text-muted)]">
                      {formatDate(lead.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus(lead.id, e.target.value as Lead['status'])}
                    className="input h-8 rounded-lg bg-surface-800 border border-surface-600 px-2 text-xs"
                  >
                    <option value="novo">Novo</option>
                    <option value="contatado">Contatado</option>
                    <option value="convertido">Convertido</option>
                    <option value="perdido">Perdido</option>
                  </select>
                  <a
                    href={getWpLink(lead.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 px-3 rounded-lg bg-green-600 hover:bg-green-500 flex items-center gap-1.5 text-xs text-white transition-colors"
                  >
                    <Phone size={12} />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[var(--border)]">
                <p className="text-sm text-[var(--text-muted)]">
                  <span className="font-medium">WhatsApp:</span> {lead.whatsapp}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {Object.entries(lead.dados).map(([key, value]) => (
                    <Badge key={key} variant="muted" size="sm">
                      {key}: {String(value)}
                    </Badge>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}