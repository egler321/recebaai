'use client';

import { useState } from 'react';
import Link from 'next/link';
import { posthog } from 'posthog-js';

interface FormData {
  nome: string;
  whatsapp: string;
  imobiliaria: string;
  corretores: string;
  faturamento: string;
  problema: string;
  cidade: string;
  lgpd: boolean;
}

interface FormErrors {
  nome?: string;
  whatsapp?: string;
  imobiliaria?: string;
  corretores?: string;
  faturamento?: string;
  problema?: string;
  cidade?: string;
  lgpd?: string;
}

export default function ImobiliariasLandingPage() {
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
    if (!formData.imobiliaria.trim()) {
      newErrors.imobiliaria = 'Nome da imobiliária é obrigatório';
    }
    if (!formData.corretores) {
      newErrors.corretores = 'Quantidade de corretores é obrigatória';
    }
    if (!formData.faturamento) {
      newErrors.faturamento = 'Faturamento é obrigatório';
    }
    if (!formData.problema) {
      newErrors.problema = 'Principal problema é obrigatório';
    }
    if (!formData.cidade.trim()) {
      newErrors.cidade = 'Cidade é obrigatória';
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
      imobiliaria: formData.get('imobiliaria') as string,
      corretores: formData.get('corretores') as string,
      faturamento: formData.get('faturamento') as string,
      problema: formData.get('problema') as string,
      cidade: formData.get('cidade') as string,
      lgpd: formData.get('lgpd') === 'on',
    };

    if (!validateForm(data)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/lp/imobiliarias/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      posthog.capture('lp_imobiliarias_cadastro_attempt', data);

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
              Você sabe exatamente o que cada corretor está fazendo com os leads de hoje?
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-text-secondary sm:text-xl">
              ConectaPay padroniza o atendimento de toda a equipe, automatiza
              o follow-up de cada lead e gera o Pix de sinal sem ninguém
              precisar lembrar. Você acompanha tudo em tempo real.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <a
                href="#cadastro"
                className="rounded-lg bg-brand-500 px-8 py-4 text-base font-semibold text-white shadow-glow-brand transition-all hover:bg-brand-400 hover:scale-105"
              >
                👉 Quero ver como funciona para a minha imobiliária
              </a>
            </div>
            <p className="mt-4 text-sm text-text-muted">
              Sem contrato. Piloto fechado com vagas limitadas para imobiliárias.
            </p>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
            Se pelo menos um desses soa familiar, continue lendo.
          </h2>
          <ul className="mt-8 space-y-4">
            {[
              'Você já descobriu tarde que um corretor havia parado de dar retorno a um lead — e o cliente fechou com a concorrência.',
              'Quando você pergunta "quantos leads entraram essa semana?", ninguém tem o número exato.',
              'Você já treinou o time sobre como dar follow-up. Na semana seguinte, estava tudo igual.',
              'Todo mês tem a mesma reunião sobre "padrão de atendimento". E todo mês precisa ter de novo.',
              'Tem correria para cobrar inadimplente de aluguel toda virada de mês. Alguém do time lembra, alguém esquece.',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-text-secondary">
                <span className="text-danger-400 mt-1">▪</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-lg bg-surface-800 p-6 border border-surface-700">
            <p className="text-lg text-text-primary">
              Esses não são problemas de corretor.
            </p>
            <p className="mt-2 text-xl font-bold text-brand-400">
              São problemas de processo.
            </p>
            <p className="mt-2 text-text-secondary">
              E processo não se resolve com treinamento — se resolve com sistema.
            </p>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 bg-surface-900">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl text-center">
            Como o ConectaPay transforma o processo da sua imobiliária
          </h2>
          <div className="mt-12 space-y-8">
            <div className="rounded-lg bg-surface-800 p-6 border border-surface-700">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 rounded-full bg-brand-500/20 p-3">
                  <span className="text-2xl">1</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    Lead entra — por qualquer canal
                  </h3>
                  <p className="text-text-secondary mb-2">
                    WhatsApp da imobiliária, Zap, OLX, Instagram, indicação
                  </p>
                  <p className="text-brand-400 font-medium">
                    → ConectaPay distribui para o corretor certo e inicia o atendimento
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-surface-800 p-6 border border-surface-700">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 rounded-full bg-brand-500/20 p-3">
                  <span className="text-2xl">2</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    O processo acontece — com ou sem o corretor lembrar
                  </h3>
                  <p className="text-text-secondary mb-2">
                    Cadência de follow-up automática: dia 1, dia 3, dia 7, dia 15
                  </p>
                  <p className="text-brand-400 font-medium">
                    → Se o corretor responde, ótimo. Se não, o sistema avisa o gestor.
                  </p>
                  <p className="text-brand-400 font-medium">
                    → Você vê tudo no dashboard: quem respondeu, quem está atrasado.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-surface-800 p-6 border border-surface-700">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 rounded-full bg-brand-500/20 p-3">
                  <span className="text-2xl">3</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    Na hora de fechar, Pix não depende de ninguém
                  </h3>
                  <p className="text-text-secondary mb-2">
                    Link de sinal ou entrada enviado automaticamente após confirmação
                  </p>
                  <p className="text-brand-400 font-medium">
                    → Transação registrada. Sem &quot;ah, eu não tinha mandado ainda.&quot;
                  </p>
                  <p className="text-brand-400 font-medium">
                    → Você vê o status de cada negociação em tempo real.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
            O que muda quando processo substitui disciplina
          </h2>
          <div className="mt-8 space-y-6">
            {[
              {
                title: 'Visibilidade total do pipeline',
                description: 'Você vê cada lead, em qual etapa está, quem é o responsável e quando foi o último contato — sem perguntar para ninguém.',
              },
              {
                title: 'Padrão de atendimento real',
                description: 'Todo lead recebe a mesma sequência de mensagens, no mesmo timing, com o mesmo tom. Não importa se o corretor está animado ou cansado.',
              },
              {
                title: 'Alerta antes de perder o negócio',
                description: 'Se um lead passou 48h sem resposta, você recebe aviso. Não descobre quando o cliente já fechou com outro.',
              },
              {
                title: 'Cobrança que se paga sozinha',
                description: 'Régua automática para inadimplentes de aluguel. Lembrete educado, depois firme, depois Pix direto. Equipe para de gastar tempo com operacional repetitivo.',
              },
              {
                title: 'Pós-venda que gera indicação',
                description: 'Cliente que comprou recebe régua automática: 30 dias, 6 meses, 1 ano. Indicação e recompra não dependem mais de memória.',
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
            Piloto fechado: selecionando imobiliárias agora
          </h2>
          <div className="mt-8 text-center">
            <p className="text-lg text-text-secondary mb-8">
              Estamos construindo o ConectaPay junto com imobiliárias reais.
              Não é produto pronto vendido de prateleira — é solução moldada
              pela sua operação.
            </p>
            <div className="grid gap-6 md:grid-cols-2 text-left">
              {[
                'Configuração personalizada para o processo da sua equipe',
                'Onboarding presencial (remoto) com o time fundador',
                'Preço de piloto congelado pelo primeiro ano',
                'Suas dores como prioridade no desenvolvimento',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-brand-400 text-xl">→</span>
                  <span className="text-text-primary">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-10 inline-flex items-center gap-4 rounded-lg bg-surface-800 px-6 py-4 border border-surface-700">
              <div className="text-center">
                <div className="text-3xl font-bold text-brand-400">187</div>
                <div className="text-sm text-text-muted">imobiliárias na lista de espera</div>
              </div>
              <div className="h-12 w-px bg-surface-700" />
              <div className="text-center">
                <div className="text-3xl font-bold text-warning-400">25</div>
                <div className="text-sm text-text-muted">vagas do piloto fechado</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section id="cadastro" className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl text-center">
            Candidate sua imobiliária ao piloto. Grátis. 2 minutos.
          </h2>

          {submitStatus === 'success' && (
            <div className="mt-8 rounded-lg bg-success-900/20 border border-success-500 p-8 text-center">
              <div className="text-5xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-success-400 mb-2">
                Candidatura enviada!
              </h3>
              <p className="text-text-secondary">
                Obrigado pelo interesse. Analisaremos sua candidatura e retornaremos em até 48h úteis pelo WhatsApp informado.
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
                <label htmlFor="imobiliaria" className="block text-sm font-medium text-text-primary mb-2">
                  Nome da imobiliária *
                </label>
                <input
                  type="text"
                  id="imobiliaria"
                  name="imobiliaria"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  placeholder="Nome da sua imobiliária"
                />
                {errors.imobiliaria && (
                  <p className="mt-1 text-sm text-danger-400">{errors.imobiliaria}</p>
                )}
              </div>

              <div>
                <label htmlFor="corretores" className="block text-sm font-medium text-text-primary mb-2">
                  Quantos corretores na equipe? *
                </label>
                <select
                  id="corretores"
                  name="corretores"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">Selecione...</option>
                  <option value="2-5">2–5</option>
                  <option value="6-10">6–10</option>
                  <option value="11-20">11–20</option>
                  <option value="mais-20">+20</option>
                </select>
                {errors.corretores && (
                  <p className="mt-1 text-sm text-danger-400">{errors.corretores}</p>
                )}
              </div>

              <div>
                <label htmlFor="faturamento" className="block text-sm font-medium text-text-primary mb-2">
                  Fatura aproximado/mês? *
                </label>
                <select
                  id="faturamento"
                  name="faturamento"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">Selecione...</option>
                  <option value="ate-50k">até R$50k</option>
                  <option value="50k-150k">R$50–150k</option>
                  <option value="150k-500k">R$150–500k</option>
                  <option value="acima-500k">acima de R$500k</option>
                </select>
                {errors.faturamento && (
                  <p className="mt-1 text-sm text-danger-400">{errors.faturamento}</p>
                )}
              </div>

              <div>
                <label htmlFor="problema" className="block text-sm font-medium text-text-primary mb-2">
                  Maior problema hoje: *
                </label>
                <select
                  id="problema"
                  name="problema"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">Selecione...</option>
                  <option value="equipe-sem-padrao">Equipe sem padrão</option>
                  <option value="falta-visibilidade">Falta de visibilidade do pipeline</option>
                  <option value="follow-up-inconsistente">Follow-up inconsistente do time</option>
                  <option value="cobranca-manual">Cobrança manual de aluguel</option>
                  <option value="distribuicao-leads">Distribuição de leads sem controle</option>
                </select>
                {errors.problema && (
                  <p className="mt-1 text-sm text-danger-400">{errors.problema}</p>
                )}
              </div>

              <div>
                <label htmlFor="cidade" className="block text-sm font-medium text-text-primary mb-2">
                  Cidade / UF *
                </label>
                <input
                  type="text"
                  id="cidade"
                  name="cidade"
                  required
                  className="w-full rounded-lg bg-surface-800 border border-surface-600 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  placeholder="São Paulo / SP"
                />
                {errors.cidade && (
                  <p className="mt-1 text-sm text-danger-400">{errors.cidade}</p>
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
                  Opt-out a qualquer momento. Conforme LGPD.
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
                {isSubmitting ? 'Enviando...' : '👉 Candidatar minha imobiliária ao piloto'}
              </button>

              <p className="text-center text-sm text-text-muted">
                Analisamos cada candidatura individualmente. Retorno em até 48h úteis.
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
                q: '"Meus corretores vão ter que mudar de ferramenta?"',
                a: 'Não. O ConectaPay funciona dentro do WhatsApp que já usam. A mudança para eles é mínima. A mudança para você é total.',
              },
              {
                q: '"Consigo ver o WhatsApp de cada corretor?"',
                a: 'Você vê métricas e status de cada lead — não o conteúdo privado das conversas. Transparência sem invasão.',
              },
              {
                q: '"E se um corretor não quiser usar?"',
                a: 'O sistema atua nos leads que entram pelo canal da imobiliária. O corretor recebe o lead já com histórico e follow-up iniciado.',
              },
              {
                q: '"Funciona com imóveis de locação também?"',
                a: 'Sim. Régua de cobrança para inadimplentes, renovação de contrato, reajuste de aluguel — tudo automatizado.',
              },
              {
                q: '"Quanto custa?"',
                a: 'O piloto tem condições exclusivas. Apresentamos os planos na call de qualificação — variando por número de corretores.',
              },
              {
                q: '"Preciso de integração com meu sistema atual?"',
                a: 'Na maioria dos casos, não. Mas mapeamos na call de qualificação para garantir que vai funcionar com sua operação.',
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
            ConectaPay — Automação de atendimento, follow-up e cobranças para imobiliárias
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
