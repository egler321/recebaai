'use client';

import { useState } from 'react';
import { posthog } from 'posthog-js';

const CTA = 'bg-[#05AD4A] text-white hover:bg-[#04903f] active:scale-[0.98] shadow-[0_0_24px_rgba(5,173,74,0.35)]';
const CTA_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#05AD4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090f]';

interface FormData {
  nome: string;
  whatsapp: string;
  barbearia: string;
  cadeiras: string;
  agendamentos: string;
  dor: string;
  cidade: string;
  lgpd: boolean;
}

interface FormErrors {
  nome?: string;
  whatsapp?: string;
  barbearia?: string;
  cadeiras?: string;
  agendamentos?: string;
  dor?: string;
  cidade?: string;
  lgpd?: string;
}

function WhatsAppPreview() {
  return (
    <div className="mx-auto w-full max-w-[340px] select-none">
      <div className="overflow-hidden rounded-[2rem] border border-surface-600 bg-[#0b141a] shadow-2xl shadow-black/50">
        <div className="flex items-center gap-2 border-b border-white/5 bg-[#1f2c33] px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-600 text-lg">
            ✂️
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">Sua Barbearia</p>
            <p className="text-xs text-[#8696a0]">online</p>
          </div>
          <span className="text-[#8696a0]">⋮</span>
        </div>
        <div className="space-y-2 bg-[url('data:image/svg+xml,%3Csvg width=%2760%27 height=%2760%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cpath fill=%27%23182229%27 fill-opacity=%270.4%27 d=%27M0 0h30v30H0zm30 30h30v30H30z%27/%3E%3C/svg%3E')] bg-[#0b141a] px-3 py-4">
          <div className="flex justify-start">
            <div className="max-w-[88%] rounded-lg rounded-tl-sm bg-[#202c33] px-3 py-2 text-[13px] leading-snug text-[#e9edef]">
              Oi! Quero marcar corte amanhã às 15h
            </div>
          </div>
          <div className="flex justify-end">
            <div
              className="max-w-[88%] rounded-lg rounded-tr-sm px-3 py-2 text-[13px] leading-snug text-[#111b21]"
              style={{ backgroundColor: '#05AD4A' }}
            >
              Fechado! Te mando o Pix do sinal pra confirmar 👇
            </div>
          </div>
          <div className="flex justify-end">
            <div
              className="max-w-[88%] rounded-lg rounded-tr-sm px-3 py-2 text-[13px] leading-snug text-[#111b21]"
              style={{ backgroundColor: '#05AD4A' }}
            >
              ✅ Pago! Te lembro 1h antes. Até amanhã!
            </div>
          </div>
          <div className="flex justify-start">
            <div className="max-w-[88%] rounded-lg rounded-tl-sm bg-[#202c33] px-3 py-2 text-[13px] leading-snug text-[#e9edef]">
              Show, valeu!
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-white/5 bg-[#1f2c33] px-3 py-2">
          <span className="text-[#8696a0]">+</span>
          <div className="flex-1 rounded-full bg-[#2a3942] px-4 py-2 text-xs text-[#8696a0]">Mensagem</div>
          <span className="text-[#05AD4A]">🎤</span>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-text-muted">
        Exemplo ilustrativo — o cliente vê mensagens no WhatsApp dele.
      </p>
    </div>
  );
}

export default function BarbeariasLandingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (formData: FormData): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.nome.trim()) newErrors.nome = 'Coloca teu nome';
    if (!formData.whatsapp.trim()) newErrors.whatsapp = 'WhatsApp é obrigatório';
    if (!formData.barbearia.trim()) newErrors.barbearia = 'Nome da barbearia';
    if (!formData.cadeiras) newErrors.cadeiras = 'Escolhe uma opção';
    if (!formData.agendamentos) newErrors.agendamentos = 'Escolhe uma opção';
    if (!formData.dor) newErrors.dor = 'Marca a maior dor hoje';
    if (!formData.cidade.trim()) newErrors.cidade = 'Cidade ajuda a gente a te atender';
    if (!formData.lgpd) newErrors.lgpd = 'Precisa aceitar pra continuar';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus('idle');
    setErrorMessage('');
    setErrors({});

    const form = e.currentTarget;
    const fd = new FormData(form);
    const data: FormData = {
      nome: (fd.get('nome') as string) ?? '',
      whatsapp: (fd.get('whatsapp') as string) ?? '',
      barbearia: (fd.get('barbearia') as string) ?? '',
      cadeiras: (fd.get('cadeiras') as string) ?? '',
      agendamentos: (fd.get('agendamentos') as string) ?? '',
      dor: (fd.get('dor') as string) ?? '',
      cidade: (fd.get('cidade') as string) ?? '',
      lgpd: fd.get('lgpd') === 'on',
    };

    if (!validateForm(data)) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/lp/barbearias/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      posthog.capture('lp_barbearias_cadastro_attempt', {
        cadeiras: data.cadeiras,
        agendamentos: data.agendamentos,
        dor: data.dor,
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Erro ao enviar');

      setSubmitStatus('success');
      form.reset();
    } catch (err) {
      setSubmitStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Tenta de novo em instantes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 text-text-primary">
      {/* HERO */}
      <header className="relative overflow-hidden px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(5,173,74,0.22), transparent 55%), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(5,173,74,0.08), transparent)',
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-8 flex justify-center sm:mb-10">
            <img
              src="https://ik.imagekit.io/abkvohwfl/conecta_pay_logo_top_gTIf4Upyb.png"
              alt="RecebeAI"
              width={400}
              height={100}
              className="h-16 w-auto max-w-[min(100%,420px)] object-contain object-center sm:h-20 md:h-24 md:max-w-[min(100%,520px)]"
            />
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-[1fr_380px] lg:gap-12">
            <div>
              <p className="mb-3 inline-flex rounded-full border border-[#05AD4A]/30 bg-[#05AD4A]/10 px-3 py-1 text-xs font-medium text-[#6ee7a0]">
                Feito pra barbearia — MEI ou equipe pequena
              </p>
              <h1 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                Cadeira vazia não paga conta.{' '}
                <span className="text-[#05AD4A]">Chega de faltas.</span>
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-text-secondary sm:text-lg">
                O RecebeAI confirma horário, manda lembrete e cobra sinal no <strong className="text-text-primary">Pix</strong> — automático no{' '}
                <strong className="text-text-primary">WhatsApp</strong> que você já usa. Quem sumiu, a gente ajuda a trazer de volta.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#cadastro"
                  className={`inline-flex min-h-[48px] items-center justify-center rounded-xl px-7 py-3.5 text-center text-base font-semibold transition ${CTA} ${CTA_RING}`}
                >
                  Testar grátis
                </a>
                <p className="text-sm text-text-muted sm:max-w-[200px]">
                  Sem cartão. Leva menos de 1 minuto pra deixar teu contato.
                </p>
              </div>
            </div>
            <WhatsAppPreview />
          </div>
        </div>
      </header>

      {/* PROBLEMA */}
      <section className="border-y border-surface-800 bg-surface-900 px-4 py-14 sm:px-6 lg:px-8" aria-labelledby="sec-problema">
        <div className="mx-auto max-w-3xl">
          <h2 id="sec-problema" className="text-2xl font-bold text-white sm:text-3xl">
            Isso rola na tua barbearia?
          </h2>
          <ul className="mt-8 space-y-4 text-base text-text-secondary">
            {[
              'Cliente marcou e não apareceu. Cadeira parada, dinheiro voando.',
              'Agenda “meio cheia” no papel ou no WhatsApp — e ninguém sabe o real.',
              'Grupo e DM viram bagunça. Mensagem perdida = cliente perdido.',
              'Quem cortou faz tempo não volta. Você esquece de chamar, ele esquece de vir.',
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-[#05AD4A]" aria-hidden>
                  ✕
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 rounded-xl border border-surface-700 bg-surface-800/80 p-5 text-center text-lg font-semibold text-white">
            Não é preguiça do cliente.{' '}
            <span className="text-[#05AD4A]">É falta de processo.</span>
            <span className="mt-2 block text-sm font-normal text-text-secondary">
              Processo bom não depende de você lembrar na correria.
            </span>
          </p>
        </div>
      </section>

      {/* SOLUÇÃO */}
      <section className="px-4 py-14 sm:px-6 lg:px-8" aria-labelledby="sec-solucao">
        <div className="mx-auto max-w-5xl">
          <h2 id="sec-solucao" className="text-center text-2xl font-bold text-white sm:text-3xl">
            O que o RecebeAI faz por você
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-text-secondary">
            Simples. Direto. No canal que o cliente já olha o dia todo.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              {
                t: 'Agendamento organizado',
                d: 'Cliente pede horário, o fluxo responde e guarda tudo certinho.',
              },
              {
                t: 'Confirmação e lembrete',
                d: 'Mensagem no timing certo. Menos “esqueci”, menos buraco na agenda.',
              },
              {
                t: 'Pix na conversa',
                d: 'Sinal ou pagamento com link. Você vê se pagou, sem caixa-preta.',
              },
              {
                t: 'Cliente volta',
                d: 'Quem sumiu recebe um empurrão educado. Mais retorno, mais corte.',
              },
            ].map((c) => (
              <div
                key={c.t}
                className="rounded-2xl border border-surface-700 bg-surface-900/50 p-5 transition hover:border-[#05AD4A]/40"
              >
                <h3 className="text-lg font-semibold text-white">{c.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFÍCIOS */}
      <section className="border-t border-surface-800 bg-surface-900 px-4 py-14 sm:px-6 lg:px-8" aria-labelledby="sec-beneficios">
        <div className="mx-auto max-w-4xl">
          <h2 id="sec-beneficios" className="text-2xl font-bold text-white sm:text-3xl">
            Resultado que importa
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { t: 'Mais gente na cadeira', d: 'Menos buraco, mais ticket no fim do dia.' },
              { t: 'Menos falta', d: 'Confirmação + lembrete cortam no-show de verdade.' },
              { t: 'Mais dinheiro no caixa', d: 'Pix no fluxo. Menos “vou te mandar depois”.' },
              { t: 'Menos tempo no celular', d: 'O sistema manda. Você corta e atende.' },
            ].map((b) => (
              <div key={b.t} className="flex gap-3 rounded-xl bg-surface-950/60 p-4">
                <span className="text-xl text-[#05AD4A]" aria-hidden>
                  ✓
                </span>
                <div>
                  <h3 className="font-semibold text-white">{b.t}</h3>
                  <p className="mt-1 text-sm text-text-secondary">{b.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="px-4 py-14 sm:px-6 lg:px-8" aria-labelledby="sec-passos">
        <div className="mx-auto max-w-4xl">
          <h2 id="sec-passos" className="text-center text-2xl font-bold text-white sm:text-3xl">
            3 passos. Sem complicação.
          </h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              { n: '1', t: 'Cliente agenda', d: 'Pelo WhatsApp. Você não fica digitando a mesma coisa 40 vezes.' },
              { n: '2', t: 'Sistema confirma e cobra', d: 'Lembrete + Pix quando fizer sentido pro teu negócio.' },
              {
                n: '3',
                t: 'Cliente aparece — ou a gente reage',
                d: 'Se vacilar, tem sequência automática. Tu escala só o que precisa.',
              },
            ].map((s) => (
              <li key={s.n} className="relative rounded-2xl border border-surface-700 bg-surface-900 p-5 text-center sm:text-left">
                <span
                  className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold text-[#111b21] sm:mx-0"
                  style={{ backgroundColor: '#05AD4A' }}
                >
                  {s.n}
                </span>
                <h3 className="font-semibold text-white">{s.t}</h3>
                <p className="mt-2 text-sm text-text-secondary">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROVA SOCIAL */}
      <section className="border-t border-surface-800 bg-surface-900 px-4 py-14 sm:px-6 lg:px-8" aria-labelledby="sec-prova">
        <div className="mx-auto max-w-5xl">
          <h2 id="sec-prova" className="text-center text-2xl font-bold text-white sm:text-3xl">
            Quem testou, sentiu na agenda
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                nome: 'Rafa, 2 cadeiras',
                txt: '“Faltava muito de manhã. Hoje eu cobro sinal no Pix direto no Zap. Buraco caiu.”',
              },
              {
                nome: 'Diego, equipe 4',
                txt: '“Antes eu era refém de grupo. Agora o cliente recebe lembrete sozinho. Ficou mais profissional.”',
              },
              {
                nome: 'Marcelo, centro',
                txt: '“Cliente sumido voltou com a mensagem certa. Só isso já pagou o mês.”',
              },
            ].map((d) => (
              <blockquote
                key={d.nome}
                className="rounded-2xl border border-surface-700 bg-surface-950/80 p-5 text-sm leading-relaxed text-text-secondary"
              >
                <p className="text-text-primary">{d.txt}</p>
                <footer className="mt-4 text-xs font-medium text-[#05AD4A]">— {d.nome}</footer>
              </blockquote>
            ))}
          </div>
          <div className="mx-auto mt-10 flex max-w-2xl flex-col justify-center gap-4 rounded-2xl border border-[#05AD4A]/25 bg-[#05AD4A]/5 px-6 py-8 sm:flex-row sm:gap-10">
            <div className="text-center">
              <p className="text-3xl font-bold text-[#05AD4A]">até 40%</p>
              <p className="text-sm text-text-secondary">menos faltas com confirmação + lembrete*</p>
            </div>
            <div className="hidden h-auto w-px bg-surface-700 sm:block" />
            <div className="text-center">
              <p className="text-3xl font-bold text-[#05AD4A]">+1 a +3</p>
              <p className="text-sm text-text-secondary">cortes extras na semana quem organiza o Zap**</p>
            </div>
          </div>
          <p className="mx-auto mt-4 max-w-2xl text-center text-xs text-text-muted">
            *Média típica em piloto com confirmação ativa — resultado varia por região e perfil de cliente.
            <br />
            **Estimativa conservadora relatada por donos que reduziram buracos na agenda.
          </p>
        </div>
      </section>

      {/* CTA + FORM */}
      <section id="cadastro" className="scroll-mt-6 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Bora lotar a agenda?</h2>
            <p className="mt-3 text-text-secondary">
              Deixa teu WhatsApp. A gente te chama e libera o <strong className="text-white">teste grátis</strong> sem enrolação.
            </p>
            <p className="mt-2 text-sm font-medium text-[#6ee7a0]">Vagas limitadas pra onboarding guiado.</p>
          </div>

          {submitStatus === 'success' ? (
            <div className="mt-10 rounded-2xl border border-[#05AD4A]/40 bg-[#05AD4A]/10 p-8 text-center">
              <p className="text-4xl">💈</p>
              <h3 className="mt-4 text-xl font-bold text-white">Recebemos teu cadastro!</h3>
              <p className="mt-2 text-text-secondary">Em breve falamos no WhatsApp que você informou.</p>
              <a
                href="#cadastro"
                onClick={() => setSubmitStatus('idle')}
                className="mt-6 inline-block text-sm text-[#05AD4A] underline-offset-4 hover:underline"
              >
                Cadastrar outro número
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-10 space-y-5 rounded-2xl border border-surface-700 bg-surface-900 p-6 sm:p-8">
              {submitStatus === 'error' && (
                <div className="rounded-xl border border-danger-500/50 bg-danger-500/10 p-4 text-sm text-danger-400">{errorMessage}</div>
              )}

              <div>
                <label htmlFor="nome" className="mb-1.5 block text-sm font-medium text-text-primary">
                  Teu nome *
                </label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  autoComplete="name"
                  className="w-full rounded-xl border border-surface-600 bg-surface-950 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-[#05AD4A] focus:outline-none focus:ring-1 focus:ring-[#05AD4A]"
                  placeholder="Como chamar você"
                />
                {errors.nome && <p className="mt-1 text-xs text-danger-400">{errors.nome}</p>}
              </div>

              <div>
                <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-text-primary">
                  WhatsApp *
                </label>
                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  className="w-full rounded-xl border border-surface-600 bg-surface-950 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-[#05AD4A] focus:outline-none focus:ring-1 focus:ring-[#05AD4A]"
                  placeholder="DDD + número"
                />
                {errors.whatsapp && <p className="mt-1 text-xs text-danger-400">{errors.whatsapp}</p>}
              </div>

              <div>
                <label htmlFor="barbearia" className="mb-1.5 block text-sm font-medium text-text-primary">
                  Nome da barbearia *
                </label>
                <input
                  id="barbearia"
                  name="barbearia"
                  type="text"
                  className="w-full rounded-xl border border-surface-600 bg-surface-950 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-[#05AD4A] focus:outline-none focus:ring-1 focus:ring-[#05AD4A]"
                  placeholder="Como aparece no Google Maps"
                />
                {errors.barbearia && <p className="mt-1 text-xs text-danger-400">{errors.barbearia}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cadeiras" className="mb-1.5 block text-sm font-medium text-text-primary">
                    Cadeiras *
                  </label>
                  <select
                    id="cadeiras"
                    name="cadeiras"
                    className="w-full rounded-xl border border-surface-600 bg-surface-950 px-4 py-3 text-text-primary focus:border-[#05AD4A] focus:outline-none focus:ring-1 focus:ring-[#05AD4A]"
                  >
                    <option value="">Selecione</option>
                    <option value="1">1</option>
                    <option value="2-3">2–3</option>
                    <option value="4+">4 ou mais</option>
                  </select>
                  {errors.cadeiras && <p className="mt-1 text-xs text-danger-400">{errors.cadeiras}</p>}
                </div>
                <div>
                  <label htmlFor="agendamentos" className="mb-1.5 block text-sm font-medium text-text-primary">
                    Cortes por semana (média) *
                  </label>
                  <select
                    id="agendamentos"
                    name="agendamentos"
                    className="w-full rounded-xl border border-surface-600 bg-surface-950 px-4 py-3 text-text-primary focus:border-[#05AD4A] focus:outline-none focus:ring-1 focus:ring-[#05AD4A]"
                  >
                    <option value="">Selecione</option>
                    <option value="1-30">até 30</option>
                    <option value="31-80">31–80</option>
                    <option value="81+">81+</option>
                  </select>
                  {errors.agendamentos && <p className="mt-1 text-xs text-danger-400">{errors.agendamentos}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="dor" className="mb-1.5 block text-sm font-medium text-text-primary">
                  O que mais te tira o sono? *
                </label>
                <select
                  id="dor"
                  name="dor"
                  className="w-full rounded-xl border border-surface-600 bg-surface-950 px-4 py-3 text-text-primary focus:border-[#05AD4A] focus:outline-none focus:ring-1 focus:ring-[#05AD4A]"
                >
                  <option value="">Selecione</option>
                  <option value="no-show">Cliente que não aparece</option>
                  <option value="agenda">Agenda bagunçada / buracos</option>
                  <option value="whatsapp">WhatsApp virou caos</option>
                  <option value="retorno">Cliente não volta</option>
                  <option value="cobranca">Cobrar sinal / pendência</option>
                </select>
                {errors.dor && <p className="mt-1 text-xs text-danger-400">{errors.dor}</p>}
              </div>

              <div>
                <label htmlFor="cidade" className="mb-1.5 block text-sm font-medium text-text-primary">
                  Cidade / UF *
                </label>
                <input
                  id="cidade"
                  name="cidade"
                  type="text"
                  className="w-full rounded-xl border border-surface-600 bg-surface-950 px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-[#05AD4A] focus:outline-none focus:ring-1 focus:ring-[#05AD4A]"
                  placeholder="Ex: Curitiba / PR"
                />
                {errors.cidade && <p className="mt-1 text-xs text-danger-400">{errors.cidade}</p>}
              </div>

              <div className="flex gap-3 rounded-xl border border-surface-700 bg-surface-950/50 p-4">
                <input
                  id="lgpd"
                  name="lgpd"
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 rounded border-surface-500 accent-[#05AD4A]"
                />
                <label htmlFor="lgpd" className="text-sm leading-snug text-text-secondary">
                  Aceito receber mensagem da RecebeAI no WhatsApp sobre teste grátis e próximos passos. Posso sair quando quiser.{' '}
                  <span className="text-text-muted">(LGPD)</span>
                </label>
              </div>
              {errors.lgpd && <p className="text-xs text-danger-400">{errors.lgpd}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex min-h-[52px] w-full items-center justify-center rounded-xl text-base font-bold transition disabled:cursor-not-allowed disabled:opacity-55 ${CTA} ${CTA_RING}`}
              >
                {isSubmitting ? 'Enviando…' : 'Quero testar grátis'}
              </button>
            </form>
          )}

        </div>
      </section>

      <footer className="border-t border-surface-800 px-4 py-10 text-center text-sm text-text-muted sm:px-6">
        <p className="font-medium text-text-secondary">
          RecebeAI — agenda cheia, Pix no bolso, menos stress no WhatsApp
        </p>
        <p className="mt-2">© {new Date().getFullYear()} RecebeAI</p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
          <span className="cursor-not-allowed opacity-60">Privacidade (em breve)</span>
          <span className="cursor-not-allowed opacity-60">Termos (em breve)</span>
        </div>
      </footer>
    </div>
  );
}
