'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Download, Eye, XCircle, AlertTriangle, Loader2, CheckCircle, FileText, MinusCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { cn } from '@/lib/cn';

type DocStatus = 'authorized' | 'transmitting' | 'rejected' | 'cancelled' | 'draft' | 'denied';
type DocType = 'NF-e' | 'NFS-e' | 'NFC-e';

interface FiscalDoc {
  id: string;
  number: string;
  type: DocType;
  client: string;
  value: number;
  status: DocStatus;
  createdAt: Date;
  errorCode?: string;
}

const docs: FiscalDoc[] = [
  { id: '1', number: '000125', type: 'NF-e',  client: 'João Alves',    value: 2500, status: 'authorized',   createdAt: new Date(Date.now() - 30 * 60000) },
  { id: '2', number: '000124', type: 'NFS-e', client: 'Maria Costa',   value: 1200, status: 'authorized',   createdAt: new Date(Date.now() - 2 * 3600000) },
  { id: '3', number: '000123', type: 'NF-e',  client: 'Pedro Lima',    value: 3800, status: 'rejected',     createdAt: new Date(Date.now() - 4 * 3600000), errorCode: '539' },
  { id: '4', number: '000122', type: 'NF-e',  client: 'Ana Paula',     value: 950,  status: 'transmitting', createdAt: new Date(Date.now() - 10 * 60000) },
  { id: '5', number: '000121', type: 'NFS-e', client: 'Carlos M.',     value: 450,  status: 'authorized',   createdAt: new Date(Date.now() - 86400000) },
  { id: '6', number: '000120', type: 'NF-e',  client: 'Lucia Santos',  value: 7200, status: 'cancelled',    createdAt: new Date(Date.now() - 2 * 86400000) },
];

const statusConfig: Record<DocStatus, { label: string; icon: React.ElementType; className: string; badge: 'success' | 'brand' | 'danger' | 'warning' | 'muted' }> = {
  authorized:   { label: 'Autorizada',    icon: CheckCircle, className: 'status-authorized',    badge: 'success' },
  transmitting: { label: 'Transmitindo',  icon: Loader2,     className: 'status-transmitting',  badge: 'brand' },
  rejected:     { label: 'Rejeitada',     icon: XCircle,     className: 'status-rejected',      badge: 'danger' },
  cancelled:    { label: 'Cancelada',     icon: MinusCircle, className: 'status-draft',         badge: 'muted' },
  draft:        { label: 'Rascunho',      icon: FileText,    className: 'status-draft',         badge: 'muted' },
  denied:       { label: 'Denegada',      icon: AlertTriangle, className: 'status-pending',     badge: 'warning' },
};

const rejections = docs.filter((d) => d.status === 'rejected');

export default function FiscalPage() {
  const [activeTab, setActiveTab] = useState<DocType | 'all'>('all');

  const filtered = activeTab === 'all' ? docs : docs.filter((d) => d.type === activeTab);
  const authorizedCount = docs.filter((d) => d.status === 'authorized').length;
  const firstTransmissionRate = ((authorizedCount / docs.length) * 100).toFixed(0);

  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Fiscal</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Emissão e acompanhamento de documentos fiscais eletrônicos
          </p>
        </div>
        <Link href="/fiscal/emitir">
          <Button leftIcon={<Plus size={14} />}>Emitir nota</Button>
        </Link>
      </motion.div>

      {/* KPIs */}
      <motion.div variants={containerVariants} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Emitidas hoje', value: docs.length, color: 'text-[var(--text-primary)]' },
          { label: 'Autorizadas', value: authorizedCount, color: 'text-receita-300' },
          { label: 'Rejeitadas', value: rejections.length, color: 'text-danger-400' },
          { label: 'Taxa 1ª transmissão', value: `${firstTransmissionRate}%`, color: 'text-brand-400' },
        ].map((kpi) => (
          <motion.div key={kpi.label} variants={itemVariants}>
            <Card className="p-4">
              <p className={`text-2xl font-bold font-mono ${kpi.color}`}>{kpi.value}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">{kpi.label}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Fila de exceções */}
      {rejections.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card className="p-4 border-danger-500/30 bg-danger-500/5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={16} className="text-danger-400" />
              <h3 className="text-sm font-semibold text-danger-400">
                Fila de exceções — {rejections.length} documento(s) rejeitado(s)
              </h3>
            </div>
            <div className="space-y-2">
              {rejections.map((doc) => (
                <div key={doc.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-700 border border-danger-500/20">
                  <XCircle size={14} className="text-danger-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--text-primary)]">
                      {doc.type} #{doc.number} — <span className="text-danger-400">Rejeição {doc.errorCode}</span>
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{doc.client} · {formatCurrency(doc.value)}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <Button size="sm" variant="danger">Corrigir</Button>
                    <Button size="sm" variant="ghost"><Eye size={12} /></Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Tabs por tipo */}
      <motion.div variants={itemVariants} className="flex gap-1 p-1 bg-surface-700 rounded-xl w-fit">
        {(['all', 'NF-e', 'NFS-e', 'NFC-e'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
              activeTab === tab
                ? 'bg-brand-500 text-white'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab === 'all' ? 'Todos' : tab}
          </button>
        ))}
      </motion.div>

      {/* Tabela */}
      <motion.div variants={itemVariants}>
        <Card noPad>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {['Número', 'Tipo', 'Cliente', 'Valor', 'Status', 'Data/hora', 'Ações'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-muted)] whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((doc) => {
                  const cfg = statusConfig[doc.status];
                  const Icon = cfg.icon;
                  return (
                    <tr key={doc.id} className="hover:bg-surface-700 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-[var(--text-muted)]">#{doc.number}</td>
                      <td className="px-4 py-3">
                        <Badge variant="brand" size="sm">{doc.type}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">{doc.client}</td>
                      <td className="px-4 py-3 text-sm font-bold font-mono text-[var(--text-primary)]">{formatCurrency(doc.value)}</td>
                      <td className="px-4 py-3">
                        <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full', cfg.className)}>
                          <Icon size={10} className={doc.status === 'transmitting' ? 'animate-spin' : ''} />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {formatDateTime(doc.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button className="p-1.5 rounded-lg hover:bg-surface-600 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" title="Visualizar">
                            <Eye size={14} />
                          </button>
                          <button className="p-1.5 rounded-lg hover:bg-surface-600 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" title="Download PDF/XML">
                            <Download size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
