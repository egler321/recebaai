'use client';

import { useState } from 'react';
import Link from 'next/link';
import { posthog } from 'posthog-js';

interface FormData {
  nome: string;
  whatsapp: string;
  segmento: string;
  agendamentos: string;
  dor: string;
  lgpd: boolean;
}

interface FormErrors {
  nome?: string;
  whatsapp?: string;
  segmento?: string;
  agendamentos?: string;
  dor?: string;
  lgpd?: string;
}

export default function ClinicasLandingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (formData: FormData): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }
    if (!formData.whatsapp.trim()) {
      newErrors.whatsapp = 'WhatsApp é obrigatório';
    }
    if (!formData.segmento) {
      newErrors.segmento = 'Segmento é obrigatório';
    }
    if (!formData.agendamentos) {
      newErrors.agendamentos = 'Quantidade de agendamentos é obrigatória';
    }
    if (!formData.dor) {
      newErrors.dor = 'Principal dor é obrigatória';
    }
    if (!formData.lgpd) {
      newErrors.lgpd = 'Você precisa concordar com os termos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus('idle');
    setErrorMessage('');
    setErrors({});

    const form = e.currentTarget;
    const formData = new FormData(form);

    const data: FormData = {
      nome: formData.get('nome') as string,
      whatsapp: formData.get('whatsapp') as string,
      segmento: formData.get('segmento') as string,
      agendamentos: formData.get('agendamentos') as string,
      dor: formData.get('dor') as string,
      lgpd: formData.get('lgpd') === 'on',
    };

    if (!validateForm(data)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/lp/clinicas/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      posthog.capture('lp_clinicas_cadastro_attempt', data);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Erro ao enviar');
      }

      setSubmitStatus('success');
      form.reset();
    } catch (err) {
      setSubmitStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao enviar. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="relative mx-auto max-w-7xl">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
              Pare de perder dinheiro com horários vazios e clientes que somem
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-text-secondary sm:text-xl">
              Confirmação de consulta, follow-up automático e cobrança via Pix —
              tudo pelo WhatsApp que você já usa. Sem sistema complicado. Sem CRM.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <a
                href="#cadastro"
                id='cadastro'
                className="rounded-lg bg-brand-500 px-8 py-4 text-base font-semibold text-white shadow-glow-brand transition-all hover:bg-brand-400 hover:scale-105"
              >
                👉 Quero entrar na lista de acesso antecipado
              </a>
            </div>
            <p className="mt-4 text-sm text-text-muted">
              Gratuito para entrar. Vagas limitadas para o piloto.
            </p>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
            Isso acontece na sua clínica toda semana?
          </h2>
          <ul className="mt-8 space-y-4">
            {[
              'Profissional parado esperando paciente que não avisou que não viria',
              'Cliente que fez o procedimento há 45 dias e nunca mais entrou em contato',
              'Você mandou mensagem de cobrança para 1, esqueceu de mandar para 3',
              'Lead perguntou o preço no Instagram, você respondeu — e sumiu',
              'Controle de pacotes em caderneta ou planilha que ninguém atualiza direito',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-text-secondary">
                <span className="text-danger-400">▪</span>
                <p className='text-lg'>{item}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-lg bg-surface-800 p-6 border border-surface-700 text-center">
            <p className="text-lg font-semibold text-text-primary">
              Se você balançou a cabeça concordando com 2 ou mais...
            </p>
            <p className="mt-2 text-2xl font-bold text-danger-400">
              Você está perdendo dinheiro que já era seu.
            </p>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 bg-surface-900">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl text-center">
            Como o ConectaPay funciona
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                icon: '📱',
                title: 'Cliente agenda ou entra em contato pelo WhatsApp',
                description: 'Sistema recebe e registra automaticamente',
              },
              {
                icon: '💬',
                title: 'ConectaPay envia confirmação, lembrete e follow-up',
                description: 'No horário certo, com a mensagem certa',
              },
              {
                icon: '💵',
                title: 'Quando chega a hora de pagar, o link Pix já está na conversa',
                description: 'Cliente paga, você recebe. Automático.',
              },
            ].map((step, i) => (
              <div key={i} className="relative">
                <div className="rounded-lg bg-surface-800 p-6 border border-surface-700 h-full">
                  <div className="text-4xl mb-4">{step.icon}</div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    {step.title}
                  </h3>
                  <p className="text-text-secondary">{step.description}</p>
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-brand-500 text-2xl">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
            O que muda na prática
          </h2>
          <div className="mt-8 space-y-6">
            {[
              {
                title: 'Menos horários vazios',
                description: 'Confirmações e lembretes automáticos reduzem no-show sem você precisar ligar para ninguém.',
              },
              {
                title: 'Clientes antigos voltando',
                description: 'Follow-up inteligente reativa quem sumiu antes de você precisar lembrar o nome deles.',
              },
              {
                title: 'Cobrança sem constrangimento',
                description: 'O sistema cobra com a frequência e o tom certos. Você recebe o Pix. Sem awkward.',
              },
              {
                title: 'Controle sem planilha',
                description: 'Sessões de pacote, saldo pendente e histórico do cliente num lugar só — acessível pelo celular.',
              },
              {
                title: 'Mais tempo para o que importa',
                description: 'Menos mensagem manual, menos esquecimento, mais foco em atender e crecer.',
              },
            ].map((benefit, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-shrink-0 text-success-400 text-2xl">✅</div>
                <div>
                  <h3 className="text-lg font-semibold text-text-primary mb-1">
                    {benefit.title}
                  </h3>
                  <p className="text-text-secondary">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 bg-surface-900">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl text-center">
            Por que entrar na lista agora
          </h2>
          <div className="mt-8 text-center">
            <p className="text-lg text-text-secondary mb-8">
              Estamos selecionando clínicas e estúdios de estética para o
              piloto fechado do ConectaPay.
            </p>
            <div className="grid gap-6 md:grid-cols-2 text-left">
              {[
                'Acesso exclusivo antes do lançamento público',
                'Onboarding personalizado (você não está sozinho)',
                'Preço de early adopter — congelado para sempre',
                'Voz direta no desenvolvimento (sua dor moldará o produto)',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-brand-400 text-xl">→</span>
                  <span className="text-text-primary">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-10 inline-flex items-center gap-4 rounded-lg bg-surface-800 px-6 py-4 border border-surface-700">
              <div className="text-center">
                <div className="text-3xl font-bold text-brand-400">127</div>
                <div className="text-sm text-text-muted">clínicas já na lista</div>
              </div>
              <div className="h-12 w-px bg-surface-700" />
              <div className="text-center">
                <div className="text-3xl font-bold text-warning-400">30</div>
                <div className="text-sm text-text-muted">vagas do piloto</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section id="cadastro" className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl text-center">
            Entre na lista. É grátis e leva 30 segundos.
          </h2>

          {submitStatus === 'success' && (
            <div className="mt-8 rounded-lg bg-success-900/20 border border-success-500 p-8 text-center">
              <div className="text-5xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-success-400 mb-2">
                Inscrição confirmada!
              </h3>
              <p className="text-text-secondary">
                Obrigado pelo interesse. Em breve entraremos em contato pelo WhatsApp informado.
              </p>
            </div>
          )}

          {submitStatus !== 'success' && (
            <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-lg bg-surface-900 p-8 border border-surface-700">
              {submitStatus === 'error' && (
                <div className="rounded-lg bg-danger-900/20 border border-danger-500 p-4 text-danger-400">
                  {errorMessage}
                </div>
              )}

              <div>
                <label htmlFor="nome" className="block text-sm font-medium text-text-primary mb-2">
                  Nome *
                </label>
                <input
                  type="text"
                  id="nome"
                  name="nome"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  placeholder="Seu nome"
                />
                {errors.nome && (
                  <p className="mt-1 text-sm text-danger-400">{errors.nome}</p>
                )}
              </div>

              <div>
                <label htmlFor="whatsapp" className="block text-sm font-medium text-text-primary mb-2">
                  WhatsApp *
                </label>
                <input
                  type="tel"
                  id="whatsapp"
                  name="whatsapp"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  placeholder="(11) 9XXXX-XXXX"
                />
                {errors.whatsapp && (
                  <p className="mt-1 text-sm text-danger-400">{errors.whatsapp}</p>
                )}
              </div>

              <div>
                <label htmlFor="segmento" className="block text-sm font-medium text-text-primary mb-2">
                  Segmento *
                </label>
                <select
                  id="segmento"
                  name="segmento"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">Selecione...</option>
                  <option value="clinica-medica">Clínica médica</option>
                  <option value="estetica">Estética</option>
                  <option value="depilacao">Depilação</option>
                  <option value="pilates">Pilates</option>
                  <option value="personal">Personal</option>
                  <option value="barbearia">Barbearia</option>
                  <option value="outro">Outro</option>
                </select>
                {errors.segmento && (
                  <p className="mt-1 text-sm text-danger-400">{errors.segmento}</p>
                )}
              </div>

              <div>
                <label htmlFor="agendamentos" className="block text-sm font-medium text-text-primary mb-2">
                  Quantos agendamentos por semana? *
                </label>
                <select
                  id="agendamentos"
                  name="agendamentos"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">Selecione...</option>
                  <option value="1-20">1–20</option>
                  <option value="21-50">21–50</option>
                  <option value="51-100">51–100</option>
                  <option value="mais-100">+100</option>
                </select>
                {errors.agendamentos && (
                  <p className="mt-1 text-sm text-danger-400">{errors.agendamentos}</p>
                )}
              </div>

              <div>
                <label htmlFor="dor" className="block text-sm font-medium text-text-primary mb-2">
                  Qual sua maior dor hoje? *
                </label>
                <select
                  id="dor"
                  name="dor"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">Selecione...</option>
                  <option value="no-show">No-show</option>
                  <option value="recompra">Recompra</option>
                  <option value="cobranca">Cobrança</option>
                  <option value="follow-up">Follow-up de leads</option>
                  <option value="pacotes">Controle de pacotes</option>
                </select>
                {errors.dor && (
                  <p className="mt-1 text-sm text-danger-400">{errors.dor}</p>
                )}
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="lgpd"
                  name="lgpd"
                  required
                  className="mt-1 h-4 w-4 rounded border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500"
                />
                <label htmlFor="lgpd" className="text-sm text-text-secondary">
                  Concordo em receber comunicações do ConectaPay via WhatsApp.
                  Sem spam. Cancelamento a qualquer momento. (LGPD)
                </label>
              </div>
              {errors.lgpd && (
                <p className="text-sm text-danger-400">{errors.lgpd}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-brand-500 px-8 py-4 text-base font-semibold text-white shadow-glow-brand transition-all hover:bg-brand-400 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isSubmitting ? 'Enviando...' : '👉 Quero meu acesso antecipado'}
              </button>

              <p className="text-center text-sm text-text-muted">
                Sem cartão de crédito. Sem compromisso. Só oportunidade.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 bg-surface-900">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl text-center mb-12">
            Perguntas Frequentes
          </h2>
          <div className="space-y-6">
            {[
              {
                q: '"Preciso mudar o WhatsApp que já uso?"',
                a: 'Não. O ConectaPay funciona com o número que você já tem.',
              },
              {
                q: '"É difícil de configurar?"',
                a: 'Você configura em menos de 15 minutos com nossa ajuda. Sem instalar nada. Sem técnico.',
              },
              {
                q: '"E se meu cliente não quiser receber mensagem automática?"',
                a: 'Todo cliente tem opt-out simples. Compliance total com LGPD. Sua reputação protegida.',
              },
              {
                q: '"Preciso de contrato longo?"',
                a: 'Não. Você entra, usa, e sai quando quiser.',
              },
              {
                q: '"Funciona para clínica pequena?"',
                a: 'Especialmente para clínicas pequenas — é exatamente para quem não tem equipe de marketing ou CRM caro.',
              },
            ].map((faq, i) => (
              <div key={i} className="rounded-lg bg-surface-800 p-6 border border-surface-700">
                <h3 className="text-lg font-semibold text-brand-400 mb-2">
                  ❓ {faq.q}
                </h3>
                <p className="text-text-secondary">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-8 sm:px-6 lg:px-8 border-t border-surface-800">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-text-primary font-semibold">
            ConectaPay — Automação de vendas e cobranças via WhatsApp com Pix
          </p>
          <p className="mt-2 text-sm text-text-muted">
            © 2026 ConectaPay. Todos os direitos reservados.
          </p>
          <div className="mt-4 flex justify-center gap-6 text-sm text-text-secondary">
            <Link href="#" className="hover:text-brand-400">Política de privacidade</Link>
            <Link href="#" className="hover:text-brand-400">Termos de uso</Link>
            <Link href="#" className="hover:text-brand-400">Cancelar inscrição</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}