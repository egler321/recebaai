'use client';

import { motion } from 'framer-motion';
import {
  DollarSign, FileText, Clock, Receipt,
  TrendingUp, Users, ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import { KPICard } from '@/components/dashboard/KPICard';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { GoalBar } from '@/components/dashboard/GoalBar';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/cn';

const revenueData = [
  { day: '05/04', value: 1200 }, { day: '06/04', value: 2100 },
  { day: '07/04', value: 800 },  { day: '08/04', value: 3200 },
  { day: '09/04', value: 1800 }, { day: '10/04', value: 2900 },
  { day: '11/04', value: 1500 }, { day: '12/04', value: 4100 },
  { day: '13/04', value: 2200 }, { day: '14/04', value: 3800 },
  { day: '15/04', value: 2400 }, { day: '16/04', value: 5200 },
  { day: '17/04', value: 3100 }, { day: '18/04', value: 4600 },
  { day: '19/04', value: 2340 },
];

const atRiskClients = [
  { id: '1', name: 'Roberto Alves', lastContact: '12 dias', value: 2800, risk: 'high' },
  { id: '2', name: 'Fernanda Lima', lastContact: '9 dias', value: 1500, risk: 'medium' },
  { id: '3', name: 'Marcos Santos', lastContact: '8 dias', value: 900, risk: 'medium' },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-800 border border-surface-500 rounded-xl p-3 shadow-lg">
        <p className="text-xs text-[var(--text-muted)] mb-1">{label}</p>
        <p className="text-sm font-bold text-receita-300 font-mono">
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="space-y-6 max-w-7xl"
    >
      {/* Saudação */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-black text-[var(--text-primary)]">
          {greeting()}, João! ☀️
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">
          Aqui está o resumo do seu negócio hoje, 19 de abril de 2026.
        </p>
      </motion.div>

      {/* Meta do mês */}
      <motion.div variants={itemVariants}>
        <GoalBar current={9600} target={15000} month="Abril" daysLeft={11} />
      </motion.div>

      {/* KPI Cards */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <KPICard
          title="Receita hoje"
          value={2340}
          format="currency"
          trend={18.4}
          variant="success"
          icon={<DollarSign size={20} />}
        />
        <KPICard
          title="Orçamentos abertos"
          value={12}
          trend={-2}
          variant="default"
          icon={<FileText size={20} />}
          subtitle="3 aguardando resposta"
        />
        <KPICard
          title="Pix pendente"
          value={780}
          format="currency"
          trend={5.2}
          variant="warning"
          icon={<Clock size={20} />}
          progress={62}
          progressLabel="do total cobrado"
        />
        <KPICard
          title="NF emitidas hoje"
          value={8}
          trend={0}
          variant="achievement"
          icon={<Receipt size={20} />}
          subtitle="2 aguardando autorização"
        />
      </motion.div>

      {/* Linha 2: Atividade + Ações */}
      <motion.div variants={containerVariants} className="grid lg:grid-cols-3 gap-4">
        {/* Activity Feed */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Atividade recente</CardTitle>
              <Link href="#" className="text-xs text-brand-400 hover:underline flex items-center gap-1">
                Ver tudo <ArrowRight size={12} />
              </Link>
            </CardHeader>
            <ActivityFeed maxItems={6} />
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <QuickActions streak={5} />
        </motion.div>
      </motion.div>

      {/* Gráfico de receita */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-receita-300" />
              <CardTitle>Receita dos últimos 15 dias</CardTitle>
            </div>
            <Badge variant="success" dot>
              R$ 39.240 total
            </Badge>
          </CardHeader>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6c47ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6c47ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: '#6b6b9e' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#6c47ff"
                  strokeWidth={2}
                  fill="url(#colorRevenue)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#6c47ff', stroke: '#1e1e35', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Clientes em risco */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users size={16} className="text-warning-400" />
              <CardTitle>Clientes em risco (sem contato recente)</CardTitle>
            </div>
            <Badge variant="warning" dot>
              {atRiskClients.length} clientes
            </Badge>
          </CardHeader>
          <div className="space-y-2">
            {atRiskClients.map((client) => (
              <div
                key={client.id}
                className={cn(
                  'flex items-center gap-4 p-3 rounded-xl border transition-colors hover:bg-surface-700 cursor-pointer',
                  client.risk === 'high'
                    ? 'border-l-2 border-l-danger-500 border-[var(--border)]'
                    : 'border-l-2 border-l-warning-400 border-[var(--border)]',
                )}
              >
                <div className="h-9 w-9 rounded-full bg-surface-600 flex items-center justify-center text-sm font-bold text-[var(--text-secondary)] shrink-0">
                  {client.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{client.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">Sem contato há {client.lastContact}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold font-mono text-[var(--text-primary)]">
                    {formatCurrency(client.value)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">em aberto</p>
                </div>
                <button className="shrink-0 text-xs font-medium text-brand-400 hover:underline ml-2">
                  Ativar follow-up
                </button>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
