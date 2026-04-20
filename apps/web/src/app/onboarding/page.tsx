'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, QrCode, Zap } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ProgressBar } from '@/components/ui/progress';
import { pageVariants, scaleInVariants } from '@/lib/animations';
import posthog from 'posthog-js';

const TOTAL_STEPS = 5;

type BusinessType = 'mei' | 'pme' | 'contador' | null;
type Focus = 'conversao' | 'relacionamento' | 'fiscal' | 'tudo' | null;

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [businessType, setBusinessType] = useState<BusinessType>(null);
  const [focus, setFocus] = useState<Focus>(null);
  const [whatsappStatus, setWhatsappStatus] = useState<'idle' | 'connecting' | 'connected'>('idle');
  const [pixKey, setPixKey] = useState('');
  const [bank, setBank] = useState('');

  const progress = ((step - 1) / (TOTAL_STEPS - 1)) * 100;

  const handleConnect = async () => {
    setWhatsappStatus('connecting');
    await new Promise((r) => setTimeout(r, 2000));
    setWhatsappStatus('connected');
    posthog.capture('onboarding_whatsapp_connected');
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <StepWrapper key={1}>
            <h2 className="text-2xl font-black mb-2">Bem-vindo ao RecebeAI! 🎉</h2>
            <p className="text-[var(--text-muted)] mb-8">Como você prefere nos conhecer?</p>
            <div className="grid gap-3">
              {[
                { id: 'mei' as BusinessType, emoji: '👤', title: 'Sou MEI / autônomo', desc: 'Trabalho por conta própria' },
                { id: 'pme' as BusinessType, emoji: '🏢', title: 'Tenho uma PME', desc: 'Negócio com equipe' },
                { id: 'contador' as BusinessType, emoji: '👥', title: 'Sou contador(a)', desc: 'Gerencio clientes' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => { setBusinessType(opt.id); posthog.capture('onboarding_business_type_selected', { business_type: opt.id }); }}
                  className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-150 ${
                    businessType === opt.id
                      ? 'border-brand-500 bg-brand-500/10'
                      : 'border-[var(--border)] hover:border-brand-500/50 hover:bg-surface-700'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{opt.title}</p>
                    <p className="text-sm text-[var(--text-muted)]">{opt.desc}</p>
                  </div>
                  {businessType === opt.id && (
                    <Check size={18} className="ml-auto text-brand-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </StepWrapper>
        );

      case 2:
        return (
          <StepWrapper key={2}>
            <h2 className="text-2xl font-black mb-2">Qual é o foco principal agora?</h2>
            <p className="text-[var(--text-muted)] mb-8">
              Vamos personalizar sua experiência com base no que mais importa.
            </p>
            <div className="grid gap-3">
              {[
                { id: 'conversao' as Focus, emoji: '⚡', title: 'Vender mais', desc: 'Follow-up de orçamentos e cobranças' },
                { id: 'relacionamento' as Focus, emoji: '💬', title: 'Fidelizar clientes', desc: 'Campanhas e relacionamento' },
                { id: 'fiscal' as Focus, emoji: '📄', title: 'Notas fiscais', desc: 'Emissão automática pós-pagamento' },
                { id: 'tudo' as Focus, emoji: '🚀', title: 'Quero tudo', desc: 'Ativar todos os módulos' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => { setFocus(opt.id); posthog.capture('onboarding_focus_selected', { focus: opt.id }); }}
                  className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                    focus === opt.id
                      ? 'border-brand-500 bg-brand-500/10'
                      : 'border-[var(--border)] hover:border-brand-500/50 hover:bg-surface-700'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{opt.title}</p>
                    <p className="text-sm text-[var(--text-muted)]">{opt.desc}</p>
                  </div>
                  {focus === opt.id && (
                    <Check size={18} className="ml-auto text-brand-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </StepWrapper>
        );

      case 3:
        return (
          <StepWrapper key={3}>
            <h2 className="text-2xl font-black mb-2">Conecte seu WhatsApp</h2>
            <p className="text-[var(--text-muted)] mb-8">
              Escaneie o QR code com o WhatsApp do seu negócio para ativar a automação.
            </p>
            <div className="flex flex-col items-center gap-6">
              {whatsappStatus === 'idle' && (
                <button
                  onClick={handleConnect}
                  className="h-48 w-48 rounded-2xl border-2 border-dashed border-brand-500/40 bg-brand-500/5 flex flex-col items-center justify-center gap-3 hover:border-brand-500 transition-colors"
                >
                  <QrCode size={48} className="text-brand-400" />
                  <span className="text-sm text-[var(--text-muted)]">Clique para gerar QR code</span>
                </button>
              )}
              {whatsappStatus === 'connecting' && (
                <div className="h-48 w-48 rounded-2xl border-2 border-brand-500/50 bg-brand-500/5 flex flex-col items-center justify-center gap-3 animate-pulse-glow">
                  <div className="flex gap-1.5">
                    <span className="typing-dot bg-brand-400" />
                    <span className="typing-dot bg-brand-400" />
                    <span className="typing-dot bg-brand-400" />
                  </div>
                  <span className="text-sm text-brand-400">Aguardando conexão...</span>
                </div>
              )}
              {whatsappStatus === 'connected' && (
                <motion.div
                  variants={scaleInVariants}
                  initial="initial"
                  animate="animate"
                  className="h-48 w-48 rounded-2xl border-2 border-receita-300/60 bg-receita-300/5 flex flex-col items-center justify-center gap-3"
                >
                  <Check size={48} className="text-receita-300" />
                  <span className="text-sm text-receita-300 font-semibold">Conectado!</span>
                  <span className="text-xs text-[var(--text-muted)]">+55 11 98765-4321</span>
                </motion.div>
              )}
              <button className="text-sm text-brand-400 hover:underline">
                Usar token de API em vez disso
              </button>
            </div>
          </StepWrapper>
        );

      case 4:
        return (
          <StepWrapper key={4}>
            <h2 className="text-2xl font-black mb-2">Configure seu Pix</h2>
            <p className="text-[var(--text-muted)] mb-8">
              Informe sua chave Pix para receber pagamentos automaticamente.
            </p>
            <div className="space-y-4">
              <Input
                label="Chave Pix"
                value={pixKey}
                onChange={(e) => setPixKey(e.target.value)}
                placeholder="CPF, CNPJ, e-mail ou chave aleatória"
                leftIcon={<Zap size={14} />}
              />
              <Select
                label="Banco"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                options={[
                  { value: '', label: 'Selecione seu banco' },
                  { value: 'itau', label: 'Itaú' },
                  { value: 'bradesco', label: 'Bradesco' },
                  { value: 'inter', label: 'Banco Inter' },
                  { value: 'nubank', label: 'Nubank' },
                  { value: 'picpay', label: 'PicPay' },
                  { value: 'outro', label: 'Outro' },
                ]}
              />
              <p className="text-xs text-[var(--text-muted)]">
                Sua chave Pix é usada apenas para gerar cobranças. Nunca compartilharemos com terceiros.
              </p>
            </div>
          </StepWrapper>
        );

      case 5:
        return (
          <StepWrapper key={5}>
            <div className="text-center py-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 10, stiffness: 150 }}
                className="text-7xl mb-6"
              >
                🎊
              </motion.div>
              <h2 className="text-3xl font-black mb-2 gradient-text">
                Você está pronto!
              </h2>
              <p className="text-[var(--text-muted)] mb-8">
                Sua máquina de receita foi configurada com sucesso.
              </p>

              <div className="space-y-3 mb-8">
                {[
                  { label: 'WhatsApp conectado', done: whatsappStatus === 'connected' },
                  { label: 'Pix configurado', done: !!pixKey },
                  { label: 'Módulos prontos para ativar', done: true },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-surface-700 border border-surface-500">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center ${item.done ? 'bg-receita-300/20' : 'bg-surface-600'}`}>
                      {item.done
                        ? <Check size={12} className="text-receita-300" />
                        : <span className="h-2 w-2 rounded-full bg-surface-400" />
                      }
                    </div>
                    <span className={`text-sm ${item.done ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/30 mb-6">
                <p className="text-sm font-semibold text-brand-300">+250 XP conquistados!</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Nível 2: Empreendedor desbloqueado 🎖️</p>
              </div>

              <Link href="/dashboard" onClick={() => posthog.capture('onboarding_completed', { business_type: businessType, focus, whatsapp_connected: whatsappStatus === 'connected', pix_configured: !!pixKey })}>
                <Button size="lg" className="w-full" rightIcon={<ArrowRight size={18} />}>
                  Ir para o Dashboard
                </Button>
              </Link>
            </div>
          </StepWrapper>
        );
    }
  };

  const canAdvance = () => {
    if (step === 1) return !!businessType;
    if (step === 2) return !!focus;
    return true;
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-brand-500 flex items-center justify-center text-white font-black text-xs">
            R
          </div>
          <span className="font-bold">RecebeAI</span>
        </Link>
        <span className="text-sm text-[var(--text-muted)]">Passo {step} de {TOTAL_STEPS}</span>
      </div>

      {/* Progress */}
      <div className="px-6 py-3">
        <ProgressBar value={progress} variant="brand" size="md" />
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      {step < 5 && (
        <div className="px-6 py-4 border-t border-[var(--border)] flex items-center justify-between">
          <Button
            variant="ghost"
            leftIcon={<ArrowLeft size={16} />}
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 1}
          >
            Voltar
          </Button>
          <Button
            rightIcon={<ArrowRight size={16} />}
            onClick={() => setStep((s) => s + 1)}
            disabled={!canAdvance()}
          >
            {step === 3 && whatsappStatus !== 'connected' ? 'Pular' : 'Continuar'}
          </Button>
        </div>
      )}
    </div>
  );
}

function StepWrapper({ children, key: _ }: { children: React.ReactNode; key?: number }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}
