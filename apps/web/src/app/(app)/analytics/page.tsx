'use client';

import { motion } from 'framer-motion';
import { Download, TrendingUp, Users, MessageCircle } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency } from '@/lib/format';

const revenueData = [
  { month: 'Jan', receita: 18000 }, { month: 'Fev', receita: 22000 },
  { month: 'Mar', receita: 19500 }, { month: 'Abr', receita: 29600 },
];

const funnelData = [
  { name: 'Enviados', value: 48, fill: '#4a4a7a' },
  { name: 'Visualizados', value: 31, fill: '#6c47ff' },
  { name: 'Respondidos', value: 18, fill: '#7c5fff' },
  { name: 'Pagos', value: 11, fill: '#00f5a0' },
];

const topClients = [
  { name: 'Maria Costa', value: 12400 },
  { name: 'João Alves', value: 4800 },
  { name: 'Ana Paula', value: 6800 },
  { name: 'Pedro Lima', value: 3500 },
  { name: 'Carlos M.', value: 2100 },
];

const nfStats = [
  { name: 'Autorizadas', value: 34, color: '#00f5a0' },
  { name: 'Rejeitadas', value: 4, color: '#ef4444' },
  { name: 'Pendentes', value: 2, color: '#f97316' },
];

const TooltipContent = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800 border border-surface-500 rounded-xl p-3 shadow-lg text-xs">
      <p className="text-[var(--text-muted)] mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-bold text-[var(--text-primary)]">
          {p.name ? `${p.name}: ` : ''}{typeof p.value === 'number' && p.value > 999 ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Analytics</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Insights e relatórios do seu negócio</p>
        </div>
        <div className="flex gap-2">
          <div className="flex gap-1 p-1 bg-surface-700 rounded-xl">
            {['7d', '30d', '90d', '1a'].map((t, i) => (
              <button key={t} className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${i === 1 ? 'bg-brand-500 text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}>
                {t}
              </button>
            ))}
          </div>
          <Button variant="secondary" leftIcon={<Download size={14} />} size="sm">Exportar</Button>
        </div>
      </motion.div>

      {/* Receita */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-receita-300" />
              <CardTitle>Receita mensal</CardTitle>
            </div>
            <Badge variant="success" dot>+34% vs mês anterior</Badge>
          </CardHeader>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6c47ff" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6c47ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6b6b9e' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<TooltipContent />} />
                <Area type="monotone" dataKey="receita" stroke="#6c47ff" strokeWidth={2.5} fill="url(#colorR)" dot={false} activeDot={{ r: 5, fill: '#6c47ff', stroke: '#1e1e35', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={containerVariants} className="grid md:grid-cols-2 gap-4">
        {/* Funil de conversão */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Funil de conversão</CardTitle>
              <Badge variant="brand">34% taxa final</Badge>
            </CardHeader>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#9898c4' }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip content={<TooltipContent />} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {funnelData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Top clientes */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users size={16} className="text-brand-400" />
                <CardTitle>Top 5 clientes</CardTitle>
              </div>
            </CardHeader>
            <div className="space-y-2.5">
              {topClients.map((c, i) => (
                <div key={c.name} className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-[var(--text-muted)] w-4 shrink-0">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-[var(--text-primary)] truncate">{c.name}</span>
                      <span className="font-bold font-mono text-receita-300 shrink-0 ml-2">{formatCurrency(c.value)}</span>
                    </div>
                    <div className="h-1.5 bg-surface-600 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${(c.value / topClients[0].value) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div variants={containerVariants} className="grid md:grid-cols-2 gap-4">
        {/* Fiscal */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Documentos fiscais</CardTitle>
              <Badge variant="success">87% taxa autorização</Badge>
            </CardHeader>
            <div className="flex items-center gap-4">
              <div className="h-40 w-40 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={nfStats} cx="50%" cy="50%" innerRadius={35} outerRadius={60} dataKey="value" paddingAngle={3}>
                      {nfStats.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<TooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {nfStats.map((s) => (
                  <div key={s.name} className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ background: s.color }} />
                    <span className="text-sm text-[var(--text-secondary)]">{s.name}</span>
                    <span className="text-sm font-bold text-[var(--text-primary)] ml-auto">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* WhatsApp */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageCircle size={16} className="text-brand-400" />
                <CardTitle>Performance WhatsApp</CardTitle>
              </div>
            </CardHeader>
            <div className="space-y-3">
              {[
                { label: 'Mensagens enviadas', value: '284', pct: 100, color: 'bg-surface-400' },
                { label: 'Entregues', value: '276', pct: 97, color: 'bg-brand-500' },
                { label: 'Lidas', value: '198', pct: 72, color: 'bg-receita-400' },
                { label: 'Respondidas', value: '84', pct: 30, color: 'bg-receita-300' },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--text-muted)]">{m.label}</span>
                    <span className="font-bold text-[var(--text-primary)]">{m.value} <span className="text-[var(--text-muted)] font-normal">({m.pct}%)</span></span>
                  </div>
                  <div className="h-1.5 bg-surface-600 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
