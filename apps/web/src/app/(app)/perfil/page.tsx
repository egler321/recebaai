'use client';

import { motion } from 'framer-motion';
import { Crown, Edit, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/progress';
import { XPBar } from '@/components/gamification/XPBar';
import { BadgeGrid } from '@/components/gamification/BadgeGrid';
import { StreakHeatmap } from '@/components/gamification/StreakHeatmap';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatDate } from '@/lib/format';

const XP = 2800;
const PLAN = 'Profissional';
const PLAN_VALUE = 'R$ 97/mês';

export default function PerfilPage() {
  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6 max-w-2xl">
      {/* Header do perfil */}
      <motion.div variants={itemVariants}>
        <Card className="p-6">
          <div className="flex items-start gap-5">
            <div className="relative">
              <div className="h-20 w-20 rounded-2xl bg-brand-500/20 border-2 border-brand-500/50 flex items-center justify-center text-3xl font-black text-brand-300">
                J
              </div>
              <button className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-brand-500 flex items-center justify-center text-white hover:bg-brand-400 transition-colors">
                <Edit size={12} />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-black text-[var(--text-primary)]">João da Silva</h1>
                <Badge variant="brand" size="sm">
                  <Crown size={10} className="mr-1" /> Profissional
                </Badge>
              </div>
              <p className="text-sm text-[var(--text-muted)] mt-0.5">MEI — Barbearia do João, São Paulo</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Membro desde: {formatDate(new Date('2025-10-01'))}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* XP / Nível */}
      <motion.div variants={itemVariants}>
        <Card className="p-6">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-4">Nível e XP</h2>
          <XPBar xp={XP} />
        </Card>
      </motion.div>

      {/* Conquistas */}
      <motion.div variants={itemVariants}>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Conquistas</h2>
            <Badge variant="gold">3 / 8 desbloqueadas</Badge>
          </div>
          <BadgeGrid earnedIds={['pix', 'whatsapp', 'nota']} />
        </Card>
      </motion.div>

      {/* Streak */}
      <motion.div variants={itemVariants}>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Atividade — últimos 52 dias</h2>
            <span className="text-sm font-bold text-warning-400">🔥 5 dias seguidos</span>
          </div>
          <StreakHeatmap />
        </Card>
      </motion.div>

      {/* Plano atual */}
      <motion.div variants={itemVariants}>
        <Card className="p-6 border-brand-500/30 bg-brand-500/3">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--text-primary)]">Plano {PLAN}</h2>
                <Badge variant="brand" dot>Ativo</Badge>
              </div>
              <p className="text-sm text-[var(--text-muted)] mt-0.5">
                {PLAN_VALUE} · Próxima cobrança: 01/05/2026
              </p>
            </div>
            <Button variant="outline" size="sm">Upgrade</Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'WhatsApp', value: 'Ilimitado', ok: true },
              { label: 'Pix + NF', value: 'Incluído', ok: true },
              { label: 'Usuários', value: '3 de 3', ok: true },
              { label: 'Multi-CNPJ', value: 'Não incluído', ok: false },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-2 text-sm">
                <div className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 ${f.ok ? 'bg-receita-300/20' : 'bg-surface-600'}`}>
                  {f.ok
                    ? <Check size={10} className="text-receita-300" />
                    : <span className="text-[8px] text-surface-400">✕</span>
                  }
                </div>
                <span className="text-[var(--text-muted)]">{f.label}:</span>
                <span className={`font-medium ${f.ok ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>{f.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Dados pessoais */}
      <motion.div variants={itemVariants}>
        <Card className="p-6">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-4">Dados pessoais</h2>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Nome" defaultValue="João" />
              <Input label="Sobrenome" defaultValue="da Silva" />
            </div>
            <Input label="E-mail" defaultValue="joao@barbearia.com.br" type="email" />
            <Input label="Telefone" defaultValue="(11) 98765-4321" />
            <div className="grid grid-cols-2 gap-3">
              <Input label="CNPJ" defaultValue="12.345.678/0001-90" />
              <Input label="Cidade" defaultValue="São Paulo" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm">Cancelar</Button>
              <Button size="sm">Salvar alterações</Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
