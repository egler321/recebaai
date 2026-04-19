'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Zap, MessageCircle, RefreshCw, Clock, Receipt,
  ArrowRight, Check, Star, TrendingUp, Shield,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { containerVariants, itemVariants, fadeInVariants } from '@/lib/animations';
import { useCountUp } from '@/hooks/use-count-up';

const features = [
  {
    icon: Zap,
    title: 'Conversão',
    description: 'Follow-up automático de orçamentos, recuperação de leads e envio de link Pix. Nunca perca uma venda por falta de acompanhamento.',
    color: 'text-brand-400',
    bg: 'bg-brand-500/10',
  },
  {
    icon: MessageCircle,
    title: 'Relacionamento',
    description: 'Campanhas de WhatsApp, boas-vindas automáticas e conteúdo de valor. Clientes que se sentem lembrados compram mais.',
    color: 'text-receita-300',
    bg: 'bg-receita-300/10',
  },
  {
    icon: RefreshCw,
    title: 'Recompra',
    description: 'Lembretes inteligentes de revisão e serviço recorrente. Maximize o LTV de cada cliente com automação simples.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: Clock,
    title: 'Operacional',
    description: 'Confirmação de agendamento, cobrança inteligente e status de pedido no WhatsApp. Menos no-show, mais eficiência.',
    color: 'text-warning-400',
    bg: 'bg-warning-500/10',
  },
  {
    icon: Receipt,
    title: 'Fiscal',
    description: 'Emissão de NF-e e NFS-e integrada ao pagamento. Nota fiscal direto no WhatsApp do cliente após o Pix.',
    color: 'text-gold-400',
    bg: 'bg-gold-500/10',
  },
];

const steps = [
  { n: '01', title: 'Conecte seu WhatsApp', desc: 'Escaneie o QR code da Evolution API ou insira seu token. Pronto em 2 minutos.' },
  { n: '02', title: 'Configure seus fluxos', desc: 'Templates prontos para seguir ou personalize as mensagens do seu negócio.' },
  { n: '03', title: 'Receba enquanto dorme', desc: 'Os automações trabalham 24h/dia para converter, cobrar e manter seus clientes.' },
];

const testimonials = [
  { name: 'Carla M.', role: 'Esteticista MEI', text: 'Reduzi os no-shows em 70% com a confirmação automática de agenda. É surreal como algo tão simples fez diferença.' },
  { name: 'Paulo R.', role: 'Oficina mecânica', text: 'O follow-up automático de orçamento converteu 3 clientes que eu já tinha "perdido". Pagou o plano no primeiro mês.' },
  { name: 'Ana F.', role: 'Consultora de TI', text: 'Emito a nota fiscal direto pelo WhatsApp agora. Meu contador ficou feliz e eu economizo 2h por semana.' },
];

function StatCounter({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const value = useCountUp(target, 1500);
  return <>{prefix}{value.toLocaleString('pt-BR')}{suffix}</>;
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 glass border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-black text-sm shadow-[0_0_16px_rgba(108,71,255,0.5)]">
              R
            </div>
            <span className="font-bold text-base tracking-tight">RecebeAI</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm text-[var(--text-muted)]">
            <a href="#funcionalidades" className="hover:text-[var(--text-primary)] transition-colors">Funcionalidades</a>
            <a href="#como-funciona" className="hover:text-[var(--text-primary)] transition-colors">Como funciona</a>
            <a href="#precos" className="hover:text-[var(--text-primary)] transition-colors">Preços</a>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Entrar</Button>
            </Link>
            <Link href="/onboarding">
              <Button size="sm">Começar grátis</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden particle-bg">
        <div className="absolute inset-0 bg-[var(--gradient-hero)]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20 text-center">
          <motion.div
            variants={containerVariants}
            initial="initial"
            animate="animate"
            className="space-y-6"
          >
            <motion.div variants={itemVariants}>
              <Badge variant="brand" className="mb-2">
                Plataforma de Receita Automatizada para MEI e PME
              </Badge>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight tracking-tight"
            >
              Transforme seu WhatsApp em uma{' '}
              <span className="gradient-text">máquina de receber</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-lg sm:text-xl text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed"
            >
              Orçamentos, cobranças via Pix, follow-ups automáticos e notas fiscais —
              tudo integrado ao WhatsApp do seu negócio.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2"
            >
              <Link href="/onboarding">
                <Button size="lg" rightIcon={<ArrowRight size={18} />}>
                  Começar grátis — 14 dias
                </Button>
              </Link>
              <a href="#como-funciona">
                <Button variant="ghost" size="lg">
                  Ver demonstração
                </Button>
              </a>
            </motion.div>

            <motion.p variants={itemVariants} className="text-sm text-[var(--text-muted)]">
              Sem cartão de crédito • Configuração em 5 minutos • Cancele quando quiser
            </motion.p>
          </motion.div>

          {/* Mock dashboard flutuante */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-16 relative"
          >
            <div className="animate-float inline-block w-full max-w-3xl">
              <div className="glass rounded-2xl border border-surface-500/50 p-4 shadow-[0_32px_64px_rgba(0,0,0,0.5)]">
                {/* Mock topbar */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-3 w-3 rounded-full bg-danger-500" />
                  <div className="h-3 w-3 rounded-full bg-warning-500" />
                  <div className="h-3 w-3 rounded-full bg-receita-400" />
                  <div className="flex-1 h-6 rounded-md bg-surface-600 mx-4" />
                </div>
                {/* Mock KPI cards */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {[
                    { label: 'Receita hoje', value: 'R$ 2.340', color: 'text-receita-300' },
                    { label: 'Orçamentos', value: '12', color: 'text-brand-400' },
                    { label: 'Pix pendente', value: 'R$ 780', color: 'text-warning-400' },
                    { label: 'NF emitidas', value: '8', color: 'text-gold-400' },
                  ].map((k) => (
                    <div key={k.label} className="bg-surface-800 rounded-xl p-3 border border-surface-600">
                      <p className={`text-lg font-bold font-mono ${k.color}`}>{k.value}</p>
                      <p className="text-[10px] text-surface-300 mt-0.5">{k.label}</p>
                    </div>
                  ))}
                </div>
                {/* Mock chart bar */}
                <div className="h-24 bg-surface-800 rounded-xl border border-surface-600 flex items-end gap-1.5 px-3 pb-3">
                  {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-sm bg-brand-500/40 hover:bg-brand-500/60 transition-colors"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
            {/* Glow sob o mock */}
            <div className="absolute inset-x-1/4 bottom-0 h-20 bg-brand-500/20 blur-3xl rounded-full" />
          </motion.div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section className="border-y border-[var(--border)] bg-surface-900/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: 'MEIs e PMEs ativos', target: 1247, suffix: '+' },
              { label: 'Pix processados/mês', target: 48000, suffix: '+' },
              { label: 'Notas emitidas', target: 12800, suffix: '' },
              { label: 'Horas economizadas/semana', target: 8, suffix: 'h por usuário' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl sm:text-3xl font-black font-mono gradient-text">
                  <StatCounter target={s.target} suffix={s.suffix} />
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Funcionalidades ── */}
      <section id="funcionalidades" className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <Badge variant="brand" className="mb-3">5 módulos de valor</Badge>
            <h2 className="text-3xl sm:text-4xl font-black">
              Tudo que seu negócio precisa para{' '}
              <span className="gradient-text">crescer automaticamente</span>
            </h2>
          </div>

          <motion.div
            variants={containerVariants}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={itemVariants}
                className="card p-6 hover:border-brand-500/30 group"
              >
                <div className={`h-12 w-12 rounded-xl ${f.bg} flex items-center justify-center mb-4 group-hover:-translate-y-0.5 transition-transform`}>
                  <f.icon size={22} className={f.color} />
                </div>
                <h3 className="font-bold text-[var(--text-primary)] mb-2">{f.title}</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Como funciona ── */}
      <section id="como-funciona" className="py-20 bg-surface-900/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-black mb-3">Como funciona</h2>
            <p className="text-[var(--text-muted)]">3 passos para sua máquina de receita estar operando</p>
          </div>

          <div className="relative space-y-6">
            {/* Linha conectora */}
            <div className="absolute left-8 top-12 bottom-12 w-px bg-gradient-to-b from-brand-500 via-receita-300 to-transparent hidden md:block" />

            {steps.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15, duration: 0.4 }}
                viewport={{ once: true }}
                className="flex gap-6 items-start"
              >
                <div className="shrink-0 h-16 w-16 rounded-2xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center">
                  <span className="text-lg font-black gradient-text">{step.n}</span>
                </div>
                <div className="pt-3">
                  <h3 className="font-bold text-lg text-[var(--text-primary)]">{step.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Depoimentos ── */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-2">Quem já usa, recomenda</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card p-6 hover:border-brand-500/30">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="text-gold-400 fill-gold-400" />
                  ))}
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Preços preview ── */}
      <section id="precos" className="py-20 bg-surface-900/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <Badge variant="brand" className="mb-3">Preços simples</Badge>
          <h2 className="text-3xl sm:text-4xl font-black mb-4">
            Comece de graça, cresça no seu ritmo
          </h2>
          <p className="text-[var(--text-muted)] mb-10">
            14 dias grátis em qualquer plano. Sem cartão de crédito.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 text-left">
            {[
              { name: 'Starter', price: 'Grátis', features: ['WhatsApp (até 100 mensagens/mês)', 'Pix básico', '1 usuário', 'Suporte por email'], highlight: false },
              { name: 'Profissional', price: 'R$ 97/mês', features: ['WhatsApp ilimitado', 'Pix + Notas fiscais', 'Analytics completo', '3 usuários', 'Suporte prioritário'], highlight: true },
              { name: 'Business', price: 'R$ 297/mês', features: ['Tudo do Profissional', 'Multi-CNPJ', 'API access', 'Usuários ilimitados', 'SLA 99.9%'], highlight: false },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`card p-6 flex flex-col ${plan.highlight ? 'border-brand-500/60 bg-brand-500/5 shadow-[var(--glow-brand)]' : ''}`}
              >
                {plan.highlight && (
                  <Badge variant="brand" className="self-start mb-3">Mais popular</Badge>
                )}
                <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
                <p className="text-2xl font-black font-mono gradient-text mb-4">{plan.price}</p>
                <ul className="space-y-2 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                      <Check size={14} className="text-receita-300 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/onboarding">
                  <Button variant={plan.highlight ? 'primary' : 'outline'} className="w-full">
                    Começar agora
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900/50 via-brand-800/30 to-receita-500/10" />
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl sm:text-5xl font-black mb-4">
            Sua máquina de receita está{' '}
            <span className="gradient-text">esperando por você</span>
          </h2>
          <p className="text-[var(--text-muted)] text-lg mb-8">
            Configure em 5 minutos. Sem cartão. Sem burocracia.
          </p>
          <Link href="/onboarding">
            <Button size="lg" rightIcon={<ArrowRight size={20} />} className="text-base px-8">
              Ativar agora — 14 dias grátis
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[var(--border)] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-brand-500 flex items-center justify-center text-white font-black text-xs">R</div>
            <span className="font-semibold text-[var(--text-secondary)]">RecebeAI</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Política de Privacidade</a>
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Contato</a>
          </div>
          <span>© 2026 RecebeAI. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}
