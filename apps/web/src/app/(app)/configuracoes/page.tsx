'use client';

import { motion } from 'framer-motion';
import {
  MessageCircle, Zap, Receipt, Check, AlertTriangle,
  Settings, ChevronRight, ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { containerVariants, itemVariants } from '@/lib/animations';

const integrations = [
  {
    id: 'whatsapp',
    icon: MessageCircle,
    title: 'WhatsApp via Evolution API',
    description: '+55 11 98765-4321',
    status: 'connected' as const,
    color: 'text-receita-300',
    bg: 'bg-receita-300/10',
  },
  {
    id: 'pix',
    icon: Zap,
    title: 'Pix',
    description: '***@email.com · Banco Inter',
    status: 'connected' as const,
    color: 'text-brand-400',
    bg: 'bg-brand-500/10',
  },
  {
    id: 'fiscal',
    icon: Receipt,
    title: 'Provedor Fiscal',
    description: 'Homologação ativa · Certificado vence em 180 dias',
    status: 'warning' as const,
    color: 'text-warning-400',
    bg: 'bg-warning-500/10',
  },
];

const settings = [
  { label: 'Templates de mensagem', desc: 'Gerenciar mensagens padrão de follow-up, cobrança e boas-vindas', href: '/configuracoes/templates' },
  { label: 'Configurações fiscais', desc: 'CNPJ, IE, regime tributário, catálogo de produtos/serviços', href: '/configuracoes/fiscal' },
  { label: 'Notificações', desc: 'Alertas de pagamento, rejeições fiscais e ações pendentes', href: '/configuracoes/notificacoes' },
  { label: 'Usuários e permissões', desc: 'Convidar equipe, definir papéis (atendente, contador)', href: '/configuracoes/usuarios' },
  { label: 'Segurança', desc: 'Senha, autenticação em dois fatores, sessões ativas', href: '/configuracoes/seguranca' },
  { label: 'API & Webhooks', desc: 'Chaves de API, endpoints e logs de integração', href: '/configuracoes/api' },
];

export default function ConfiguracoesPage() {
  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="space-y-6 max-w-3xl">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-black">Configurações</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">Integrações, templates e comportamentos da plataforma</p>
      </motion.div>

      {/* Integrações */}
      <motion.div variants={itemVariants}>
        <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Integrações</h2>
        <div className="space-y-3">
          {integrations.map((integ) => (
            <Card key={integ.id} className="p-5">
              <div className="flex items-center gap-4">
                <div className={`h-11 w-11 rounded-xl ${integ.bg} flex items-center justify-center shrink-0`}>
                  <integ.icon size={20} className={integ.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-[var(--text-primary)]">{integ.title}</p>
                    <Badge
                      variant={integ.status === 'connected' ? 'success' : integ.status === 'warning' ? 'warning' : 'danger'}
                      dot
                      size="sm"
                    >
                      {integ.status === 'connected' ? 'Conectado' : integ.status === 'warning' ? 'Atenção' : 'Desconectado'}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{integ.description}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {integ.status === 'warning' && (
                    <Button variant="secondary" size="sm" leftIcon={<AlertTriangle size={12} />}>
                      Renovar
                    </Button>
                  )}
                  <Button variant="secondary" size="sm">
                    {integ.status === 'connected' ? 'Configurar' : 'Conectar'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          <button className="w-full p-4 rounded-xl border border-dashed border-[var(--border)] hover:border-brand-500/50 transition-colors text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center gap-2">
            <span className="text-xl">+</span> Adicionar integração
          </button>
        </div>
      </motion.div>

      {/* Configurações gerais */}
      <motion.div variants={itemVariants}>
        <h2 className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Geral</h2>
        <Card noPad>
          <div className="divide-y divide-[var(--border)]">
            {settings.map((s) => (
              <a
                key={s.label}
                href={s.href}
                className="flex items-center gap-4 px-5 py-4 hover:bg-surface-700 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{s.label}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{s.desc}</p>
                </div>
                <ChevronRight size={16} className="text-[var(--text-muted)] shrink-0" />
              </a>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Zona de perigo */}
      <motion.div variants={itemVariants}>
        <h2 className="text-sm font-semibold text-danger-400 mb-3">Zona de perigo</h2>
        <Card className="p-5 border-danger-500/20">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Excluir conta</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Esta ação é irreversível. Todos os dados serão perdidos.</p>
            </div>
            <Button variant="danger" size="sm">Excluir conta</Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
