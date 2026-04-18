# SDD — Plataforma de Receita Automatizada (MEI/PME)

**Versão:** 1.0  
**Data:** 2026-04-18  
**Companion:** `docs/PRD-plataforma-receita-automatizada.md`  
**Ambiente de referência:** custo inicial baixo, **pronto para escala**, stack **Vercel + Supabase** (+ serviços gerenciados).

---

## 1. Visão da arquitetura

### 1.1 Estilo arquitetural

- **Monólito modular** inicial (um deploy web) + **Edge/API routes** para webhooks de baixa latência.
- **Supabase** como backend-as-a-service: Postgres (fonte da verdade), Auth, Row Level Security, Storage, Realtime opcional.
- **Workers assíncronos** para envio de mensagens e retries (evitar processamento pesado no request do webhook).

### 1.2 Diagrama lógico (MVP → escala)

```mermaid
flowchart LR
  subgraph clients [Clientes]
    WA[WhatsApp Users]
    OP[Operadores Web]
  end

  subgraph edge [Vercel]
    WEB[Next.js App]
    API[Route Handlers / Server Actions]
    WH_M[Webhook Meta WA]
    WH_P[Webhook PSP Pix]
  end

  subgraph data [Supabase]
    PG[(PostgreSQL)]
    AUTH[Auth]
    ST[Storage]
    EF[Edge Functions optional]
  end

  subgraph async [Assíncrono]
    Q[Queue Worker]
  end

  WA <--> WH_M
  WH_M --> API
  WH_P --> API
  OP --> WEB
  WEB --> AUTH
  API --> PG
  API --> Q
  Q --> PG
  Q --> META[Meta Cloud API]
  Q --> PSP[PSP Pix API]
```

---

## 2. Stack recomendada (mercado 2025–2026)

### 2.1 Camada web e API

| Camada | Tecnologia | Justificativa |
|--------|------------|---------------|
| Frontend | **Next.js (App Router) + React + TypeScript** | SSR/ISR, ecossistema maduro, deploy nativo na Vercel. |
| Hospedagem | **Vercel** | escala automática de edge, previews por PR, Analytics. |
| Validação | **Zod** | contratos de entrada/saída compartilhados. |
| UI | **Tailwind + componentes** (ex.: shadcn/ui) | produtividade e consistência. |

### 2.2 Dados e auth

| Camada | Tecnologia | Justificativa |
|--------|------------|---------------|
| Banco | **Supabase Postgres** | multi-tenant com RLS, backups, replicação. |
| Auth | **Supabase Auth** (email/OAuth) + **sessões** no app | reduz custo de implementar IAM. |
| Arquivos | **Supabase Storage** | comprovantes, mídias de templates, exports. |
| Busca (fase 2) | **pgvector** (Supabase) | RAG/FAQ interno com guardrails. |

### 2.3 Mensageria e pagamentos

| Integração | Opção “oficial/robusta” | Opção “time-to-market” |
|------------|-------------------------|-------------------------|
| WhatsApp | **Meta Cloud API** | BSP (Twilio, Z-API, etc.) via adapter |
| Pix | PSP com API moderna (**Efí/Gerencianet, Asaas, Mercado Pago**, etc.) | escolher por taxa, SLA webhook, sandbox |

### 2.4 Filas e agendamento (crítico para escala)

**MVP econômico:**

- **Supabase Edge Functions + `pg_cron`** para tarefas simples e baixo volume.

**Escala (recomendado antes de “grande tráfego”):**

- **Inngest**, **Trigger.dev**, ou **Graphile Worker** (self-host) para workflows duráveis, retries e observabilidade.
- Alternativa cloud-neutra: **AWS SQS + Lambda** (mais ops, menor lock-in de código se bem abstraído).

### 2.5 Observabilidade

| Área | Ferramenta |
|------|--------------|
| Frontend | Vercel Analytics / Web Vitals |
| Erros | Sentry (browser + server) |
| Produto | Posthog ou Mixpanel (eventos de funil) |
| Logs API | Vercel logs + export para provedor (Axiom/Datadog) quando necessário |

### 2.6 IA (avançado, opcional no MVP)

- **Classificação de intenção** e sugestão de resposta em **Edge Function** chamando modelo via API (OpenAI/Anthropic).
- **Human-in-the-loop** para qualquer conteúdo gerado enviado ao cliente final.
- Padrões modernos: **tool use** estrito, **JSON schema**, cache de prompts, custo por tenant.

---

## 3. Modelo de dados (alto nível)

Todas as tabelas abaixo incluem `tenant_id UUID NOT NULL`.

### 3.1 Entidades principais

- **tenants** — empresa assinante.
- **users** — usuários humanos (mapeados para `auth.users`).
- **memberships** — (`user_id`, `tenant_id`, `role`).
- **customers** — clientes finais do tenant (telefone WA normalizado E.164, opt-in flags).
- **deals / quotes** — orçamentos (estado, valor, expiração).
- **invoices / payment_intents** — intenção Pix, QR estático/dinâmico, vencimento.
- **message_templates** — templates versionados + variáveis.
- **flows** — definição declarativa (JSON) ou máquina de estados (recomendado: tabelas `flow_steps`).
- **scheduled_actions** — próxima execução, payload, status (`pending/sent/failed/cancelled`).
- **events** — log append-only (webhook recebido, envio, erro) para auditoria.
- **integrations** — tokens cifrados por tenant (Meta, PSP).

### 3.2 Row Level Security (RLS)

Políticas exemplares:

- `memberships`: usuário só lê memberships onde `user_id = auth.uid()`.
- `customers`, `deals`, etc.: `tenant_id IN (SELECT tenant_id FROM memberships WHERE user_id = auth.uid())`.

**Serviço com `service_role`:** apenas em workers/server isolados, nunca no browser.

---

## 4. Fluxos técnicos críticos

### 4.1 Onboarding WhatsApp (Meta)

1. Tenant inicia “Conectar número”.
2. OAuth / fluxo Meta (WABA) — armazenar IDs e tokens com criptografia.
3. Registrar webhook na app Meta apontando para `https://<app>/api/webhooks/meta`.
4. Verificação (`hub.challenge`) e validação de assinatura (`X-Hub-Signature-256`).

### 4.2 Ingestão de mensagem inbound

1. Webhook recebe payload → valida assinatura.
2. Persiste `events` + normaliza `customers`.
3. Enfileira “interpretar mensagem” (regra ou LLM).
4. Decide próximo passo do `flow` → agenda `scheduled_actions`.

### 4.3 Geração e confirmação Pix

1. API cria cobrança no PSP → salva `payment_intents`.
2. Envia template/mensagem com copy/QR conforme política do PSP.
3. Webhook PSP → marca pago → dispara mensagens de confirmação / liberação de agenda.

**Idempotência:** chaves naturais (`provider_event_id`, `idempotency_key`).

### 4.4 Follow-up de orçamento (MVP)

Estados sugeridos: `draft → sent → opened? → reminded → accepted → paid → expired`.

Cadência default (configurável): T+0 (envio), T+24h, T+72h, T+7d — com **supressão** se cliente responder.

---

## 5. API surface (interno)

| Endpoint | Método | Uso |
|----------|--------|-----|
| `/api/webhooks/meta` | GET/POST | verificação + eventos WhatsApp |
| `/api/webhooks/psp` | POST | eventos Pix |
| `/api/cron/dispatch` | POST | disparos agendados (protegido por secret header ou Vercel Cron) |
| `/api/health` | GET | readiness |

**Segredos:** `CRON_SECRET`, `META_APP_SECRET`, `PSP_WEBHOOK_SECRET`, chaves `service_role` apenas server-side.

---

## 6. Segurança

- **CORS** restritivo nas rotas públicas de webhook (normalmente sem CORS browser).
- **Rate limiting** por IP e por `tenant_id` nas rotas públicas (Upstash Redis na Vercel é padrão de mercado).
- **WAF/CDN:** Cloudflare na frente (opcional) se necessário anti-abuso.
- **SAST/Dependency review** no CI (GitHub Actions).
- **LGPD:** rotinas `export_tenant_data()` e `delete_tenant_data()` planejadas desde o schema.

---

## 7. CI/CD

- **GitHub Actions:** `lint`, `typecheck`, `test`, `migrate`.
- **Supabase migrations** versionadas (`supabase/migrations`).
- **Preview deployments** na Vercel por PR com **branch Supabase** (recomendado) ou banco dedicado de staging.

---

## 8. Estratégia de custo (orientação)

| Componente | Custo típico inicial | Gatilho de upgrade |
|------------|---------------------|-------------------|
| Vercel hobby/pro | baixo | tráfego, builds, seats |
| Supabase free/pro | baixo | armazenamento, conexões, egress |
| Meta conversas | variável por categoria 24h | modelo de precificação do produto deve refletir custo |
| PSP | % por transação | repasse/ajuste de taxa SaaS |
| Filas gerenciadas | baixo → médio | volume de jobs, SLAs |

---

## 9. Roadmap técnico (alinhado ao PRD de fases)

### Fase A — Fundação (0–8 semanas)

- Monorepo app Next.js + Supabase schema + RLS.
- Webhooks Meta + PSP com idempotência.
- Painel mínimo: tenants, clientes, fluxos MVP, logs.

### Fase B — Confiabilidade

- Fila gerenciada + dashboards de fila morta.
- Feature flags (LaunchDarkly ou solução leve própria em tabela).

### Fase C — Inteligência

- Event tracking produto.
- Modelos de scoring de churn / recompra (começar com regras, evoluir ML).

---

## 10. Critérios de pronto técnico (DoD)

- Testes automatizados para: validação de webhook, máquina de estados do orçamento, RLS (testcontainers ou supabase local).
- Runbook: “número bloqueado”, “webhook duplicado”, “PSP fora do ar”.
- Backups e restore testados (Supabase PITR no plano pago).

---

## 11. Relação com o repositório atual

Este workspace (`recebeai`) contém, neste snapshot, principalmente **framework AIOX** (`AGENTS.md`, `.aiox-core/`) e documentação em `docs/`. O SDD acima descreve o **produto-alvo** consolidado a partir de:

- `docs/marketing-strategy-mei.html`
- landing AutoPME (link no PRD)

Quando o código aplicativo for criado, recomenda-se um monorepo (ex.: `apps/web`, `packages/shared`) ou repositório dedicado, mantendo estes documentos como fonte normativa de requisitos.

---

**Revisão técnica:** __________ | **Segurança:** __________ | **Data:** __________
